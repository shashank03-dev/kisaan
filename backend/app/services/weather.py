import json
import httpx
from datetime import datetime
from app.config import get_settings
from app.database import get_redis

settings = get_settings()

OWM_BASE = "https://api.openweathermap.org/data/3.0/onecall"
OWM_CURRENT = "https://api.openweathermap.org/data/2.5/weather"


def _cache_key(lat: float, lon: float) -> str:
    return f"weather:{round(lat, 2)}:{round(lon, 2)}"


async def get_current_weather(lat: float, lon: float) -> dict:
    redis = await get_redis()
    key = _cache_key(lat, lon)
    if redis:
        cached = await redis.get(key)
        if cached:
            return json.loads(cached)

    if not settings.openweathermap_api_key:
        return _fallback_weather(lat, lon)

    async with httpx.AsyncClient(timeout=10) as client:
        try:
            resp = await client.get(OWM_CURRENT, params={
                "lat": lat,
                "lon": lon,
                "appid": settings.openweathermap_api_key,
                "units": "metric",
            })
            resp.raise_for_status()
            data = resp.json()
            result = _parse_current(data)
        except Exception:
            result = _fallback_weather(lat, lon)

    if redis:
        await redis.setex(key, settings.weather_cache_ttl, json.dumps(result))
    return result


async def get_weather_forecast(lat: float, lon: float) -> dict:
    redis = await get_redis()
    key = f"forecast:{round(lat, 2)}:{round(lon, 2)}"
    if redis:
        cached = await redis.get(key)
        if cached:
            return json.loads(cached)

    if not settings.openweathermap_api_key:
        return _fallback_forecast()

    async with httpx.AsyncClient(timeout=15) as client:
        try:
            resp = await client.get(OWM_BASE, params={
                "lat": lat,
                "lon": lon,
                "appid": settings.openweathermap_api_key,
                "units": "metric",
                "exclude": "minutely,alerts",
            })
            resp.raise_for_status()
            data = resp.json()
            result = _parse_forecast(data)
        except Exception:
            result = _fallback_forecast()

    if redis:
        await redis.setex(key, settings.weather_cache_ttl, json.dumps(result))
    return result


async def get_weather_features(lat: float, lon: float) -> dict:
    """Extract ML features from weather data for yield prediction."""
    current = await get_current_weather(lat, lon)
    forecast = await get_weather_forecast(lat, lon)

    daily = forecast.get("daily", [])
    temps = [d["temp_avg"] for d in daily[:14] if "temp_avg" in d]
    precip = [d.get("rain", 0) for d in daily[:14]]
    humidity = [d.get("humidity", 70) for d in daily[:14]]

    gdd = sum(max(0, t - 10) for t in temps) if temps else 120
    rainfall_14d = sum(precip)
    avg_humidity = sum(humidity) / len(humidity) if humidity else 70
    temp_avg = sum(temps) / len(temps) if temps else current.get("temperature", 25)

    return {
        "temperature_avg": temp_avg,
        "temperature_min": current.get("temp_min", temp_avg - 5),
        "temperature_max": current.get("temp_max", temp_avg + 5),
        "humidity": avg_humidity,
        "rainfall_14d": rainfall_14d,
        "gdd_accumulated": gdd,
        "drought_stress_index": max(0, (avg_humidity - 40) / 60),
        "solar_radiation_avg": current.get("solar_radiation", 18.5),
        "wind_speed": current.get("wind_speed", 3.5),
        "weather_description": current.get("description", "Clear"),
        "forecast_raw": daily[:7],
    }


def _parse_current(data: dict) -> dict:
    main = data.get("main", {})
    wind = data.get("wind", {})
    weather = data.get("weather", [{}])[0]
    return {
        "temperature": main.get("temp", 25),
        "temp_min": main.get("temp_min", 20),
        "temp_max": main.get("temp_max", 32),
        "humidity": main.get("humidity", 65),
        "pressure": main.get("pressure", 1013),
        "wind_speed": wind.get("speed", 3.5),
        "description": weather.get("description", "clear sky"),
        "icon": weather.get("icon", "01d"),
        "solar_radiation": 18.5,
        "source": "openweathermap",
    }


def _parse_forecast(data: dict) -> dict:
    daily = []
    for d in data.get("daily", []):
        daily.append({
            "date": datetime.fromtimestamp(d["dt"]).isoformat(),
            "temp_avg": (d["temp"]["max"] + d["temp"]["min"]) / 2,
            "temp_max": d["temp"]["max"],
            "temp_min": d["temp"]["min"],
            "humidity": d.get("humidity", 65),
            "rain": d.get("rain", 0),
            "uvi": d.get("uvi", 5),
            "description": d.get("weather", [{}])[0].get("description", ""),
        })
    return {"daily": daily, "source": "openweathermap"}


def _fallback_weather(lat: float, lon: float) -> dict:
    # Reasonable defaults for peninsular India
    return {
        "temperature": 28.5, "temp_min": 22.0, "temp_max": 34.0,
        "humidity": 68, "pressure": 1010, "wind_speed": 4.2,
        "description": "partly cloudy", "icon": "02d",
        "solar_radiation": 19.2, "source": "fallback",
    }


def _fallback_forecast() -> dict:
    import random
    daily = []
    for i in range(8):
        daily.append({
            "date": datetime.utcnow().isoformat(),
            "temp_avg": 27 + random.uniform(-3, 4),
            "temp_max": 33 + random.uniform(-2, 3),
            "temp_min": 21 + random.uniform(-2, 3),
            "humidity": 65 + random.uniform(-10, 15),
            "rain": max(0, random.gauss(2, 3)),
            "uvi": 5.5,
            "description": "partly cloudy",
        })
    return {"daily": daily, "source": "fallback"}
