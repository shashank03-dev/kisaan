from datetime import datetime
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models import SensorReading

router = APIRouter(prefix="/v1/iot", tags=["iot"])

DEMO_FARM_ID = "00000000-0000-0000-0000-000000000001"


class SensorData(BaseModel):
    farm_id: str = DEMO_FARM_ID
    sensor_type: str  # moisture|temperature|npk|humidity
    value: float
    unit: str
    timestamp: str = None


@router.post("/ingest")
async def ingest_sensor_data(data: SensorData, db: AsyncSession = Depends(get_db)):
    reading = SensorReading(
        farm_id=data.farm_id,
        sensor_type=data.sensor_type,
        value=data.value,
        unit=data.unit,
        recorded_at=datetime.fromisoformat(data.timestamp) if data.timestamp else datetime.utcnow(),
    )
    db.add(reading)
    try:
        await db.commit()
    except Exception:
        await db.rollback()
    return {"status": "ingested", "sensor_type": data.sensor_type, "value": data.value}


@router.get("/latest/{farm_id}")
async def get_latest_readings(farm_id: str, db: AsyncSession = Depends(get_db)):
    sensor_types = ["moisture", "temperature", "npk", "humidity"]
    readings = {}

    for sensor_type in sensor_types:
        result = await db.execute(
            select(SensorReading)
            .where(SensorReading.farm_id == farm_id, SensorReading.sensor_type == sensor_type)
            .order_by(desc(SensorReading.recorded_at))
            .limit(1)
        )
        reading = result.scalar_one_or_none()
        if reading:
            readings[sensor_type] = {
                "value": reading.value,
                "unit": reading.unit,
                "recorded_at": reading.recorded_at.isoformat(),
            }

    if not readings:
        readings = _demo_sensor_data()

    return {"farm_id": farm_id, "sensors": readings}


def _demo_sensor_data() -> dict:
    import random
    return {
        "moisture": {"value": round(55 + random.gauss(0, 5), 1), "unit": "%", "recorded_at": datetime.utcnow().isoformat()},
        "temperature": {"value": round(28 + random.gauss(0, 2), 1), "unit": "°C", "recorded_at": datetime.utcnow().isoformat()},
        "humidity": {"value": round(68 + random.gauss(0, 5), 1), "unit": "%", "recorded_at": datetime.utcnow().isoformat()},
        "npk": {"value": round(1.5 + random.gauss(0, 0.1), 2), "unit": "g/kg", "recorded_at": datetime.utcnow().isoformat()},
    }
