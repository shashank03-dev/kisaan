import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models import DiseaseScan, Farm
from app.services.gpt4o_disease import analyze_disease
from app.services.tts import generate_disease_voice
from app.services.storage import upload_image

router = APIRouter(prefix="/v1/disease", tags=["disease"])

DEMO_FARM_ID = "00000000-0000-0000-0000-000000000001"


@router.post("/analyze")
async def analyze_image(
    image: UploadFile = File(...),
    crop_type: str = Form("Tomato"),
    lat: float = Form(12.9716),
    lon: float = Form(77.5946),
    season: str = Form("Kharif"),
    local_disease: str = Form(""),
    local_confidence: float = Form(0.0),
    farm_id: str = Form(DEMO_FARM_ID),
    db: AsyncSession = Depends(get_db),
):
    if image.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=400, detail="Image must be JPEG, PNG, or WebP")

    image_bytes = await image.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large (max 10MB)")

    scan_id = str(uuid.uuid4())
    image_url = await upload_image(image_bytes, f"scans/{scan_id}.jpg")

    analysis = await analyze_disease(
        image_bytes=image_bytes,
        crop_type=crop_type,
        lat=lat,
        lon=lon,
        season=season,
        local_disease=local_disease,
        local_confidence=local_confidence,
    )

    voice_url = await generate_disease_voice(analysis)

    scan = DiseaseScan(
        id=scan_id,
        farm_id=farm_id,
        image_url=image_url,
        local_disease=local_disease,
        local_confidence=local_confidence,
        cloud_disease=analysis.get("disease"),
        cloud_severity=analysis.get("severity"),
        cloud_confidence=analysis.get("confidence"),
        is_healthy=analysis.get("healthy", False),
        cause=analysis.get("cause"),
        treatments=analysis.get("treatments"),
        urgency=analysis.get("urgency"),
        voice_summary=analysis.get("voice_summary"),
        voice_audio_url=voice_url,
    )
    db.add(scan)
    try:
        await db.commit()
    except Exception:
        await db.rollback()

    return {
        "scan_id": scan_id,
        "farm_id": farm_id,
        "local_model": {
            "disease": local_disease or "Unknown",
            "confidence": local_confidence,
            "model_version": "mobilenetv3-v1.2",
        },
        "cloud_analysis": {
            **analysis,
            "source": analysis.get("source", "gpt4o"),
        },
        "voice_audio_url": voice_url,
        "image_url": image_url,
        "affected_area_estimate": _estimate_affected_area(analysis.get("severity", "Early")),
    }


@router.post("/live-frame")
async def analyze_live_frame(
    image: UploadFile = File(...),
    crop_type: str = Form("Tomato"),
    lat: float = Form(12.9716),
    lon: float = Form(77.5946),
    season: str = Form("Kharif"),
    local_disease: str = Form(""),
    local_confidence: float = Form(0.0),
    db: AsyncSession = Depends(get_db),
):
    """Fast endpoint for live camera frames — no DB write, quicker response."""
    image_bytes = await image.read()

    analysis = await analyze_disease(
        image_bytes=image_bytes,
        crop_type=crop_type,
        lat=lat,
        lon=lon,
        season=season,
        local_disease=local_disease,
        local_confidence=local_confidence,
    )

    voice_url = await generate_disease_voice(analysis)

    return {
        "analysis": analysis,
        "voice_audio_url": voice_url,
        "affected_area_estimate": _estimate_affected_area(analysis.get("severity", "Early")),
    }


@router.get("/history/{farm_id}")
async def get_scan_history(
    farm_id: str,
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(DiseaseScan)
        .where(DiseaseScan.farm_id == farm_id)
        .order_by(desc(DiseaseScan.scanned_at))
        .limit(limit)
        .offset(offset)
    )
    scans = result.scalars().all()
    return {
        "farm_id": farm_id,
        "total": len(scans),
        "scans": [
            {
                "scan_id": s.id,
                "disease": s.cloud_disease or s.local_disease,
                "severity": s.cloud_severity,
                "confidence": s.cloud_confidence or s.local_confidence,
                "is_healthy": s.is_healthy,
                "urgency": s.urgency,
                "treatments": s.treatments,
                "image_url": s.image_url,
                "voice_audio_url": s.voice_audio_url,
                "scanned_at": s.scanned_at.isoformat() if s.scanned_at else None,
            }
            for s in scans
        ],
    }


def _estimate_affected_area(severity: str) -> str:
    mapping = {
        "Early": "~5-15% of visible leaves",
        "Moderate": "~25-40% of visible leaves",
        "Severe": "~50-70% of visible leaves",
        "Critical": "~80%+ of visible leaves",
        "None": "No affected area — plant is healthy",
    }
    return mapping.get(severity, "Unknown extent")
