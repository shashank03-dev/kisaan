import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import Farm, Farmer

router = APIRouter(prefix="/v1/farms", tags=["farms"])

DEMO_FARMER_ID = "00000000-0000-0000-0000-000000000000"
DEMO_FARM_ID = "00000000-0000-0000-0000-000000000001"


class FarmCreate(BaseModel):
    name: str
    lat: float
    lon: float
    area_acres: float
    crop_type: Optional[str] = None
    variety: Optional[str] = None
    planting_date: Optional[datetime] = None
    irrigation_type: str = "rainfed"
    farmer_id: str = DEMO_FARMER_ID


class FarmUpdate(BaseModel):
    name: Optional[str] = None
    crop_type: Optional[str] = None
    variety: Optional[str] = None
    irrigation_type: Optional[str] = None


@router.post("")
async def create_farm(farm: FarmCreate, db: AsyncSession = Depends(get_db)):
    record = Farm(
        id=str(uuid.uuid4()),
        farmer_id=farm.farmer_id,
        name=farm.name,
        lat=farm.lat,
        lon=farm.lon,
        area_acres=farm.area_acres,
        crop_type=farm.crop_type,
        variety=farm.variety,
        planting_date=farm.planting_date,
        irrigation_type=farm.irrigation_type,
    )
    db.add(record)
    await db.commit()
    return {"farm_id": record.id, "name": record.name, "status": "created"}


@router.get("/{farm_id}")
async def get_farm(farm_id: str, db: AsyncSession = Depends(get_db)):
    if farm_id == DEMO_FARM_ID:
        return _demo_farm()

    result = await db.execute(select(Farm).where(Farm.id == farm_id))
    farm = result.scalar_one_or_none()
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")

    return {
        "farm_id": farm.id,
        "name": farm.name,
        "lat": farm.lat,
        "lon": farm.lon,
        "area_acres": farm.area_acres,
        "crop_type": farm.crop_type,
        "variety": farm.variety,
        "irrigation_type": farm.irrigation_type,
        "planting_date": farm.planting_date.isoformat() if farm.planting_date else None,
        "created_at": farm.created_at.isoformat() if farm.created_at else None,
    }


@router.patch("/{farm_id}")
async def update_farm(farm_id: str, update: FarmUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Farm).where(Farm.id == farm_id))
    farm = result.scalar_one_or_none()
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")

    if update.name:
        farm.name = update.name
    if update.crop_type:
        farm.crop_type = update.crop_type
    if update.variety:
        farm.variety = update.variety
    if update.irrigation_type:
        farm.irrigation_type = update.irrigation_type

    await db.commit()
    return {"farm_id": farm_id, "status": "updated"}


def _demo_farm() -> dict:
    return {
        "farm_id": DEMO_FARM_ID,
        "name": "Ramu's Farm",
        "lat": 12.9716,
        "lon": 77.5946,
        "area_acres": 2.0,
        "crop_type": "Wheat",
        "variety": "HD-2967",
        "irrigation_type": "drip",
        "planting_date": "2026-01-15",
        "farmer": {"name": "Ramu", "phone": "+91-9999999999", "language": "en-IN"},
    }
