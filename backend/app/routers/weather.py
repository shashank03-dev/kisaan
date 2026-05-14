from fastapi import APIRouter
from app.services.weather import get_current_weather, get_weather_forecast

router = APIRouter(prefix="/v1/weather", tags=["weather"])


@router.get("/current")
async def current_weather(lat: float = 12.9716, lon: float = 77.5946):
    data = await get_current_weather(lat, lon)
    return {"lat": lat, "lon": lon, **data}


@router.get("/forecast")
async def weather_forecast(lat: float = 12.9716, lon: float = 77.5946):
    data = await get_weather_forecast(lat, lon)
    return {"lat": lat, "lon": lon, **data}
