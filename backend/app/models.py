import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Float, Boolean, DateTime, Text,
    ForeignKey, Integer, BigInteger, Index, JSON
)
from sqlalchemy.orm import relationship
from app.config import get_settings
from app.database import Base

_settings = get_settings()
_is_sqlite = _settings.database_url.startswith("sqlite")

if _is_sqlite:
    # SQLite-compatible types
    from sqlalchemy import JSON as _JSONB
    _UUID_TYPE = String(36)
else:
    from sqlalchemy.dialects.postgresql import UUID as _PG_UUID, JSONB as _JSONB
    _UUID_TYPE = _PG_UUID(as_uuid=False)

_JSONB_TYPE = _JSONB


def _uuid_col(**kw):
    return Column(_UUID_TYPE, **kw)


def gen_uuid():
    return str(uuid.uuid4())


class Farmer(Base):
    __tablename__ = "farmers"

    id = _uuid_col(primary_key=True, default=gen_uuid)
    phone = Column(String(15), unique=True, nullable=False)
    name = Column(String(100))
    language = Column(String(5), default="en-IN")
    created_at = Column(DateTime, default=datetime.utcnow)

    farms = relationship("Farm", back_populates="farmer")


class Farm(Base):
    __tablename__ = "farms"

    id = _uuid_col(primary_key=True, default=gen_uuid)
    farmer_id = Column(String(36) if _is_sqlite else _UUID_TYPE, ForeignKey("farmers.id"))
    name = Column(String(100))
    lat = Column(Float)
    lon = Column(Float)
    area_acres = Column(Float)
    crop_type = Column(String(50))
    variety = Column(String(100))
    planting_date = Column(DateTime)
    irrigation_type = Column(String(30), default="rainfed")
    created_at = Column(DateTime, default=datetime.utcnow)

    farmer = relationship("Farmer", back_populates="farms")
    scans = relationship("DiseaseScan", back_populates="farm")
    predictions = relationship("YieldPrediction", back_populates="farm")
    sensor_readings = relationship("SensorReading", back_populates="farm")


class DiseaseScan(Base):
    __tablename__ = "disease_scans"

    id = _uuid_col(primary_key=True, default=gen_uuid)
    farm_id = Column(String(36) if _is_sqlite else _UUID_TYPE, ForeignKey("farms.id"))
    image_url = Column(Text)
    local_disease = Column(String(100))
    local_confidence = Column(Float)
    cloud_disease = Column(String(100))
    cloud_severity = Column(String(20))
    cloud_confidence = Column(Float)
    is_healthy = Column(Boolean, default=False)
    cause = Column(Text)
    treatments = Column(_JSONB_TYPE)
    urgency = Column(String(20))
    voice_summary = Column(Text)
    voice_audio_url = Column(Text)
    scanned_at = Column(DateTime, default=datetime.utcnow)

    farm = relationship("Farm", back_populates="scans")


class YieldPrediction(Base):
    __tablename__ = "yield_predictions"

    id = _uuid_col(primary_key=True, default=gen_uuid)
    farm_id = Column(String(36) if _is_sqlite else _UUID_TYPE, ForeignKey("farms.id"))
    crop = Column(String(50))
    variety = Column(String(100))
    planting_date = Column(DateTime)
    area_acres = Column(Float)
    predicted_yield = Column(Float)
    confidence_low = Column(Float)
    confidence_high = Column(Float)
    factors_snapshot = Column(_JSONB_TYPE)
    weekly_recommendations = Column(_JSONB_TYPE)
    voice_summary = Column(Text)
    voice_audio_url = Column(Text)
    predicted_at = Column(DateTime, default=datetime.utcnow)

    farm = relationship("Farm", back_populates="predictions")


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    farm_id = Column(String(36) if _is_sqlite else _UUID_TYPE, ForeignKey("farms.id"))
    sensor_type = Column(String(30))
    value = Column(Float)
    unit = Column(String(10))
    recorded_at = Column(DateTime, default=datetime.utcnow)

    farm = relationship("Farm", back_populates="sensor_readings")


class SoilCache(Base):
    __tablename__ = "soil_cache"

    id = Column(Integer, primary_key=True, autoincrement=True)
    lat_rounded = Column(Float, nullable=False)
    lon_rounded = Column(Float, nullable=False)
    data = Column(_JSONB_TYPE, nullable=False)
    cached_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index("ix_soil_cache_coords", "lat_rounded", "lon_rounded"),
    )
