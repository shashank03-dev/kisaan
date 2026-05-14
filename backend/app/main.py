import os
import uuid
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.config import get_settings
from app.database import engine, Base, AsyncSessionLocal
from app.models import Farmer, Farm  # ensure models registered
from app.routers import disease, yield_pred, weather, farms, iot

settings = get_settings()

DEMO_FARMER_ID = "00000000-0000-0000-0000-000000000000"
DEMO_FARM_ID = "00000000-0000-0000-0000-000000000001"


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed demo farmer + farm for hackathon (no auth)
    async with AsyncSessionLocal() as db:
        try:
            result = await db.execute(
                text("SELECT id FROM farmers WHERE id = :id"),
                {"id": DEMO_FARMER_ID},
            )
            if not result.fetchone():
                await db.execute(
                    text(
                        "INSERT INTO farmers (id, phone, name, language) "
                        "VALUES (:id, :phone, :name, :lang)"
                    ),
                    {"id": DEMO_FARMER_ID, "phone": "+919999999999", "name": "Demo Farmer", "lang": "en-IN"},
                )
                await db.execute(
                    text(
                        "INSERT INTO farms (id, farmer_id, name, lat, lon, area_acres, crop_type, variety, irrigation_type) "
                        "VALUES (:id, :fid, :name, :lat, :lon, :area, :crop, :variety, :irrig)"
                    ),
                    {
                        "id": DEMO_FARM_ID,
                        "fid": DEMO_FARMER_ID,
                        "name": "Demo Farm",
                        "lat": 12.9716,
                        "lon": 77.5946,
                        "area": 2.0,
                        "crop": "Wheat",
                        "variety": "HD-2967",
                        "irrig": "drip",
                    },
                )
                await db.commit()
        except Exception as e:
            await db.rollback()
            print(f"Seed warning (non-fatal): {e}")
    yield


app = FastAPI(
    title="AgriAI API",
    description="AI-powered smart agriculture platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(disease.router)
app.include_router(yield_pred.router)
app.include_router(weather.router)
app.include_router(farms.router)
app.include_router(iot.router)

# Serve local media (fallback when no R2)
MEDIA_DIR = "/tmp/agri-ai-media"
os.makedirs(MEDIA_DIR, exist_ok=True)
app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "agri-ai", "version": "1.0.0"}


@app.get("/")
async def root():
    return {
        "service": "AgriAI API",
        "version": "1.0.0",
        "docs": "/docs",
        "demo_farm_id": DEMO_FARM_ID,
        "endpoints": {
            "disease_analyze": "POST /v1/disease/analyze",
            "yield_predict": "POST /v1/yield/predict",
            "weather_current": "GET /v1/weather/current?lat=12.97&lon=77.59",
            "soil_data": "GET /v1/soil/data?lat=12.97&lon=77.59",
            "iot_latest": "GET /v1/iot/latest/{farm_id}",
        },
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc) if settings.debug else ""},
    )
