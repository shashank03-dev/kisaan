import json
import httpx
from datetime import datetime, timedelta
from sqlalchemy import text
from app.config import get_settings
from app.database import AsyncSessionLocal

settings = get_settings()

SOILGRIDS_URL = "https://rest.isric.org/soilgrids/v2.0/properties/query"


async def get_soil_data(lat: float, lon: float) -> dict:
    lat_r = round(lat, 2)
    lon_r = round(lon, 2)

    async with AsyncSessionLocal() as db:
        cached = await _get_cached(db, lat_r, lon_r)
        if cached:
            return cached

        data = await _fetch_soilgrids(lat_r, lon_r)
        await _save_cache(db, lat_r, lon_r, data)
        return data


async def get_soil_features(lat: float, lon: float) -> dict:
    soil = await get_soil_data(lat, lon)
    return {
        "soil_ph": soil.get("phh2o", 6.5),
        "organic_carbon": soil.get("soc", 12.0),
        "clay_fraction": soil.get("clay", 25.0),
        "sand_fraction": soil.get("sand", 40.0),
        "available_water_capacity": soil.get("awc", 0.15),
        "nitrogen": soil.get("nitrogen", 1.5),
        "bulk_density": soil.get("bdod", 1.3),
        "texture_class": soil.get("texture_class", "loam"),
        "source": soil.get("source", "soilgrids"),
    }


async def _get_cached(db, lat_r: float, lon_r: float):
    cutoff = datetime.utcnow() - timedelta(seconds=settings.soil_cache_ttl)
    result = await db.execute(
        text(
            "SELECT data FROM soil_cache WHERE lat_rounded=:lat AND lon_rounded=:lon "
            "AND cached_at > :cutoff LIMIT 1"
        ),
        {"lat": lat_r, "lon": lon_r, "cutoff": cutoff},
    )
    row = result.fetchone()
    if row:
        return row[0]
    return None


async def _save_cache(db, lat_r: float, lon_r: float, data: dict):
    try:
        await db.execute(
            text(
                "INSERT INTO soil_cache (lat_rounded, lon_rounded, data) "
                "VALUES (:lat, :lon, :data::jsonb)"
            ),
            {"lat": lat_r, "lon": lon_r, "data": json.dumps(data)},
        )
        await db.commit()
    except Exception:
        await db.rollback()


async def _fetch_soilgrids(lat: float, lon: float) -> dict:
    properties = ["phh2o", "soc", "clay", "sand", "silt", "bdod", "nitrogen", "ocd"]
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.get(SOILGRIDS_URL, params={
                "lon": lon,
                "lat": lat,
                "property": properties,
                "depth": "0-30cm",
                "value": "mean",
            })
            resp.raise_for_status()
            return _parse_soilgrids(resp.json())
    except Exception:
        return _fallback_soil(lat, lon)


def _parse_soilgrids(data: dict) -> dict:
    props = data.get("properties", {}).get("layers", [])
    result = {}
    for layer in props:
        name = layer.get("name")
        depths = layer.get("depths", [{}])
        val = depths[0].get("values", {}).get("mean") if depths else None
        if val is not None:
            unit_factor = {
                "phh2o": 0.1,   # stored as ×10
                "soc": 0.1,     # dg/kg → g/kg
                "clay": 0.1,    # g/kg → %
                "sand": 0.1,
                "silt": 0.1,
                "bdod": 0.01,   # cg/cm³ → g/cm³
                "nitrogen": 0.01,
                "ocd": 0.1,
            }.get(name, 1.0)
            result[name] = val * unit_factor

    result["awc"] = _estimate_awc(result)
    result["texture_class"] = _texture_class(result)
    result["source"] = "soilgrids"
    return result


def _estimate_awc(soil: dict) -> float:
    clay = soil.get("clay", 25)
    sand = soil.get("sand", 40)
    soc = soil.get("soc", 12)
    return max(0.05, 0.299 - 0.251 * sand/100 + 0.195 * clay/100 + 0.011 * soc)


def _texture_class(soil: dict) -> str:
    clay = soil.get("clay", 25)
    sand = soil.get("sand", 40)
    if clay > 40:
        return "clay"
    if sand > 70:
        return "sandy"
    if clay < 20 and sand > 50:
        return "sandy loam"
    if clay > 25:
        return "clay loam"
    return "loam"


def _fallback_soil(lat: float, lon: float) -> dict:
    # Indian sub-continental defaults by latitude
    if lat > 28:  # North India - alluvial
        return {"phh2o": 7.2, "soc": 8.5, "clay": 22, "sand": 45, "silt": 33,
                "bdod": 1.35, "nitrogen": 1.2, "awc": 0.14, "texture_class": "loam",
                "source": "fallback_north"}
    elif lat > 20:  # Central India - black cotton
        return {"phh2o": 7.8, "soc": 10.2, "clay": 40, "sand": 25, "silt": 35,
                "bdod": 1.25, "nitrogen": 1.5, "awc": 0.18, "texture_class": "clay",
                "source": "fallback_central"}
    else:  # South India - red laterite
        return {"phh2o": 6.0, "soc": 9.0, "clay": 28, "sand": 48, "silt": 24,
                "bdod": 1.40, "nitrogen": 1.1, "awc": 0.12, "texture_class": "sandy loam",
                "source": "fallback_south"}
