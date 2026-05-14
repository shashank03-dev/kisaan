import os
import json
import numpy as np
from datetime import datetime, date
from app.config import get_settings

settings = get_settings()

# Lazy-loaded model
_model = None

CROP_ENCODINGS = {
    "wheat": 0, "rice": 1, "tomato": 2, "maize": 3, "cotton": 4,
    "sugarcane": 5, "soybean": 6, "groundnut": 7, "onion": 8, "potato": 9,
}

VARIETY_BASE_YIELD = {
    "hd-2967": 4.8, "pk-8875": 4.2, "lok-1": 3.9,           # wheat
    "ir-64": 5.5, "pusa-basmati-1121": 4.8, "swarna": 5.2,   # rice
    "pune-selection": 28.0, "ns-585": 25.0,                    # tomato (tons/acre much higher)
    "hqpm-1": 5.8, "vivek-hybrid-9": 6.0,                     # maize
    "bt-cotton": 2.1, "dch-32": 1.8,                           # cotton
}

IRRIGATION_FACTORS = {"drip": 1.15, "sprinkler": 1.08, "flood": 1.0, "rainfed": 0.82}

BASE_YIELDS = {
    "wheat": 4.2, "rice": 5.0, "tomato": 24.0, "maize": 5.5,
    "cotton": 2.0, "sugarcane": 35.0, "soybean": 1.8, "groundnut": 1.5,
    "onion": 12.0, "potato": 10.0,
}


def _load_model():
    global _model
    if _model is not None:
        return _model
    if os.path.exists(settings.model_path):
        import joblib
        artifact = joblib.load(settings.model_path)
        # Support both old (raw model) and new (dict with model + base_yields) formats
        if isinstance(artifact, dict):
            _model = artifact.get("model")
        else:
            _model = artifact
    return _model


def predict_yield(
    crop: str,
    variety: str,
    planting_date: date,
    area_acres: float,
    lat: float,
    lon: float,
    weather: dict,
    soil: dict,
    irrigation: str = "rainfed",
    n_fertilizer: float = 80.0,
    p_fertilizer: float = 40.0,
    k_fertilizer: float = 40.0,
    iot_moisture: float = None,
) -> dict:
    crop_lower = crop.lower()
    variety_lower = variety.lower().replace(" ", "-")
    base_yield = VARIETY_BASE_YIELD.get(variety_lower, BASE_YIELDS.get(crop_lower, 4.0))
    irrig_factor = IRRIGATION_FACTORS.get(irrigation.lower(), 1.0)
    days_planted = (date.today() - planting_date).days if isinstance(planting_date, date) else 60

    features = _build_features(crop_lower, variety_lower, days_planted, weather, soil,
                                irrigation, n_fertilizer, p_fertilizer, k_fertilizer)
    model = _load_model()
    if model is not None:
        try:
            X = np.array([features]).reshape(1, -1)
            relative = float(model.predict(X)[0])
            # Model predicts relative yield; de-normalize by crop base
            predicted = relative * base_yield
        except Exception:
            predicted = _formula_predict(base_yield, irrig_factor, weather, soil, n_fertilizer)
    else:
        predicted = _formula_predict(base_yield, irrig_factor, weather, soil, n_fertilizer)

    ci_range = predicted * 0.15
    predicted = max(0.1, predicted)

    factors = _compute_factors(weather, soil, n_fertilizer, p_fertilizer, k_fertilizer,
                               irrigation, iot_moisture)
    recommendations = _weekly_recommendations(weather, soil, days_planted, crop_lower)
    harvest_days = _days_to_harvest(crop_lower, days_planted)

    total_tons = predicted * area_acres
    voice_summary = (
        f"Based on your field data and weather forecast, expect around {predicted:.1f} tons "
        f"per acre of {crop} this season, giving you a total of {total_tons:.1f} tons. "
        f"{factors['top_positive_voice']} Watch out for {factors['top_risk_voice']}."
    )

    return {
        "crop": crop,
        "variety": variety,
        "area_acres": area_acres,
        "predicted_yield": round(predicted, 2),
        "confidence_low": round(max(0.1, predicted - ci_range), 2),
        "confidence_high": round(predicted + ci_range, 2),
        "total_expected_tons": round(total_tons, 2),
        "confidence_level": "High" if ci_range / predicted < 0.12 else "Medium",
        "harvest_window_days": harvest_days,
        "factors": factors,
        "weekly_recommendations": recommendations,
        "voice_summary": voice_summary,
        "model_used": "xgboost" if model else "formula",
    }


def _formula_predict(base: float, irrig_factor: float, weather: dict, soil: dict, n: float) -> float:
    temp = weather.get("temperature_avg", 25)
    rain = weather.get("rainfall_14d", 30)
    ph = soil.get("soil_ph", 6.5)
    soc = soil.get("organic_carbon", 10)

    temp_factor = 1.0 - abs(temp - 25) * 0.02
    rain_factor = min(1.2, max(0.7, rain / 25))
    ph_factor = 1.0 - abs(ph - 6.5) * 0.05
    nitrogen_factor = min(1.2, n / 80)
    carbon_factor = min(1.1, soc / 10)

    return base * irrig_factor * temp_factor * rain_factor * ph_factor * nitrogen_factor * carbon_factor


def _build_features(crop, variety, days, weather, soil, irrigation, n, p, k) -> list:
    return [
        CROP_ENCODINGS.get(crop, 0),
        days,
        weather.get("temperature_avg", 25),
        weather.get("temperature_min", 18),
        weather.get("temperature_max", 33),
        weather.get("humidity", 65),
        weather.get("rainfall_14d", 30),
        weather.get("gdd_accumulated", 120),
        weather.get("drought_stress_index", 0.4),
        weather.get("solar_radiation_avg", 18.5),
        weather.get("wind_speed", 3.5),
        soil.get("soil_ph", 6.5),
        soil.get("organic_carbon", 10),
        soil.get("clay_fraction", 25),
        soil.get("sand_fraction", 40),
        soil.get("available_water_capacity", 0.15),
        soil.get("nitrogen", 1.5),
        IRRIGATION_FACTORS.get(irrigation, 1.0),
        n, p, k,
        1 if datetime.now().month in [6, 7, 8, 9, 10] else 0,  # kharif season
        datetime.now().year - 2000,
    ]


def _compute_factors(weather, soil, n, p, k, irrigation, iot_moisture) -> dict:
    positive = []
    negative = []

    ph = soil.get("soil_ph", 6.5)
    soc = soil.get("organic_carbon", 10)
    rain = weather.get("rainfall_14d", 30)
    temp = weather.get("temperature_avg", 25)

    if 6.0 <= ph <= 7.0:
        positive.append({"factor": "Optimal soil pH", "impact": "+6%"})
    else:
        negative.append({"factor": f"Suboptimal soil pH ({ph:.1f})", "impact": "-4%"})

    if n >= 80:
        positive.append({"factor": "Adequate nitrogen fertilizer", "impact": "+8%"})
    else:
        negative.append({"factor": "Low nitrogen application", "impact": "-7%"})

    if soc > 12:
        positive.append({"factor": "High soil organic carbon", "impact": "+5%"})
    elif soc < 8:
        negative.append({"factor": "Low soil organic carbon", "impact": "-5%"})

    if 20 <= rain <= 50:
        positive.append({"factor": "Favorable rainfall", "impact": "+4%"})
    elif rain < 10:
        negative.append({"factor": "Dry conditions forecasted", "impact": "-8%"})
    elif rain > 80:
        negative.append({"factor": "Excessive rainfall risk", "impact": "-6%"})

    if 22 <= temp <= 30:
        positive.append({"factor": "Optimal temperature range", "impact": "+3%"})
    elif temp > 35:
        negative.append({"factor": "Heat stress risk", "impact": "-5%"})

    if irrigation in ("drip", "sprinkler"):
        positive.append({"factor": f"Efficient irrigation ({irrigation})", "impact": "+10%"})

    if iot_moisture is not None:
        if 40 <= iot_moisture <= 70:
            positive.append({"factor": "Adequate soil moisture (sensor)", "impact": "+3%"})
        else:
            negative.append({"factor": "Suboptimal soil moisture (sensor)", "impact": "-4%"})

    top_pos = positive[:3]
    top_neg = negative[:3]
    top_positive_voice = f"Your soil pH and nitrogen levels are supporting a good harvest." if positive else "Conditions are average."
    top_risk_voice = f"potential dry conditions in the coming weeks." if negative else "no major risks currently."

    return {
        "positive": top_pos,
        "negative": top_neg,
        "top_positive_voice": top_positive_voice,
        "top_risk_voice": top_risk_voice,
    }


def _weekly_recommendations(weather, soil, days_planted, crop) -> list:
    recs = []
    rain = weather.get("rainfall_14d", 30)

    if rain < 15:
        recs.append({"week": 1, "action": "Increase irrigation by 30% — dry spell forecasted", "priority": "High"})

    ph = soil.get("soil_ph", 6.5)
    if ph > 7.5:
        recs.append({"week": 2, "action": "Apply gypsum or sulfur to reduce soil pH", "priority": "Medium"})
    elif ph < 6.0:
        recs.append({"week": 2, "action": "Apply agricultural lime to raise soil pH", "priority": "Medium"})

    if days_planted < 30:
        recs.append({"week": 2, "action": "Apply basal dose of DAP fertilizer (50kg/acre)", "priority": "High"})
    elif days_planted < 60:
        recs.append({"week": 3, "action": "Apply top-dress urea (25kg/acre)", "priority": "Medium"})

    recs.append({"week": 4, "action": "Scout for pest and disease symptoms — early detection saves yield", "priority": "Low"})
    return recs[:4]


def _days_to_harvest(crop: str, days_planted: int) -> dict:
    maturity = {"wheat": 120, "rice": 130, "tomato": 90, "maize": 100,
                "cotton": 170, "sugarcane": 365, "soybean": 100, "groundnut": 110}
    total_days = maturity.get(crop, 120)
    remaining = max(0, total_days - days_planted)
    from datetime import date, timedelta
    harvest_start = date.today() + timedelta(days=remaining)
    harvest_end = date.today() + timedelta(days=remaining + 15)
    return {"start": harvest_start.isoformat(), "end": harvest_end.isoformat(), "days_remaining": remaining}
