import uuid
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models import YieldPrediction
from app.services.yield_model import predict_yield
from app.services.weather import get_weather_features
from app.services.soil import get_soil_features
from app.services.tts import generate_yield_voice

router = APIRouter(prefix="/v1/yield", tags=["yield"])

DEMO_FARM_ID = "00000000-0000-0000-0000-000000000001"


class YieldPredictRequest(BaseModel):
    crop: str = Field(..., example="Wheat")
    variety: str = Field(..., example="HD-2967")
    planting_date: date = Field(..., example="2026-01-15")
    area_acres: float = Field(..., gt=0, example=2.0)
    lat: float = Field(..., example=12.9716)
    lon: float = Field(..., example=77.5946)
    irrigation: str = Field("rainfed", example="drip")
    n_fertilizer: float = Field(80.0, description="Nitrogen kg/acre")
    p_fertilizer: float = Field(40.0, description="Phosphorus kg/acre")
    k_fertilizer: float = Field(40.0, description="Potassium kg/acre")
    farm_id: str = Field(DEMO_FARM_ID)
    iot_moisture: Optional[float] = Field(None, description="Soil moisture % from sensor")


@router.post("/predict")
async def predict_crop_yield(req: YieldPredictRequest, db: AsyncSession = Depends(get_db)):
    weather = await get_weather_features(req.lat, req.lon)
    soil = await get_soil_features(req.lat, req.lon)

    prediction = predict_yield(
        crop=req.crop,
        variety=req.variety,
        planting_date=req.planting_date,
        area_acres=req.area_acres,
        lat=req.lat,
        lon=req.lon,
        weather=weather,
        soil=soil,
        irrigation=req.irrigation,
        n_fertilizer=req.n_fertilizer,
        p_fertilizer=req.p_fertilizer,
        k_fertilizer=req.k_fertilizer,
        iot_moisture=req.iot_moisture,
    )

    voice_url = await generate_yield_voice(prediction)

    pred_id = str(uuid.uuid4())
    record = YieldPrediction(
        id=pred_id,
        farm_id=req.farm_id,
        crop=req.crop,
        variety=req.variety,
        planting_date=req.planting_date,
        area_acres=req.area_acres,
        predicted_yield=prediction["predicted_yield"],
        confidence_low=prediction["confidence_low"],
        confidence_high=prediction["confidence_high"],
        factors_snapshot=prediction["factors"],
        weekly_recommendations=prediction["weekly_recommendations"],
        voice_summary=prediction["voice_summary"],
        voice_audio_url=voice_url,
    )
    db.add(record)
    try:
        await db.commit()
    except Exception:
        await db.rollback()

    return {
        "prediction_id": pred_id,
        "farm_id": req.farm_id,
        "generated_at": date.today().isoformat(),
        "crop": req.crop,
        "variety": req.variety,
        "harvest_window": prediction["harvest_window_days"],
        "prediction": {
            "yield_tons_per_acre": prediction["predicted_yield"],
            "confidence_interval": [prediction["confidence_low"], prediction["confidence_high"]],
            "total_expected_tons": prediction["total_expected_tons"],
            "confidence_level": prediction["confidence_level"],
        },
        "factors": prediction["factors"],
        "weekly_recommendations": prediction["weekly_recommendations"],
        "voice_summary": prediction["voice_summary"],
        "voice_audio_url": voice_url,
        "weather_used": {
            "temperature": weather.get("temperature_avg"),
            "rainfall_14d": weather.get("rainfall_14d"),
            "gdd": weather.get("gdd_accumulated"),
            "source": weather.get("weather_description"),
        },
        "soil_used": {
            "ph": soil.get("soil_ph"),
            "organic_carbon": soil.get("organic_carbon"),
            "texture": soil.get("texture_class"),
            "source": soil.get("source"),
        },
        "model_used": prediction.get("model_used", "formula"),
    }


@router.get("/forecast/{farm_id}")
async def get_yield_forecast(farm_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(YieldPrediction)
        .where(YieldPrediction.farm_id == farm_id)
        .order_by(desc(YieldPrediction.predicted_at))
        .limit(1)
    )
    pred = result.scalar_one_or_none()
    if not pred:
        raise HTTPException(status_code=404, detail="No yield prediction found for this farm")

    return {
        "prediction_id": pred.id,
        "farm_id": farm_id,
        "crop": pred.crop,
        "variety": pred.variety,
        "predicted_yield": pred.predicted_yield,
        "confidence_low": pred.confidence_low,
        "confidence_high": pred.confidence_high,
        "factors": pred.factors_snapshot,
        "weekly_recommendations": pred.weekly_recommendations,
        "voice_summary": pred.voice_summary,
        "voice_audio_url": pred.voice_audio_url,
        "predicted_at": pred.predicted_at.isoformat() if pred.predicted_at else None,
    }


@router.get("/history/{farm_id}")
async def get_yield_history(farm_id: str, limit: int = 10, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(YieldPrediction)
        .where(YieldPrediction.farm_id == farm_id)
        .order_by(desc(YieldPrediction.predicted_at))
        .limit(limit)
    )
    predictions = result.scalars().all()
    return {
        "farm_id": farm_id,
        "predictions": [
            {
                "prediction_id": p.id,
                "crop": p.crop,
                "variety": p.variety,
                "predicted_yield": p.predicted_yield,
                "predicted_at": p.predicted_at.isoformat() if p.predicted_at else None,
            }
            for p in predictions
        ],
    }
