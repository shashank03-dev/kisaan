-- AgriAI Database Schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS farmers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) UNIQUE NOT NULL,
  name VARCHAR(100),
  language CHAR(5) DEFAULT 'hi-IN',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
  name VARCHAR(100),
  lat DECIMAL(9,6),
  lon DECIMAL(9,6),
  area_acres DECIMAL(8,2),
  crop_type VARCHAR(50),
  variety VARCHAR(100),
  planting_date TIMESTAMPTZ,
  irrigation_type VARCHAR(30) DEFAULT 'rainfed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS disease_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID REFERENCES farms(id) ON DELETE SET NULL,
  image_url TEXT,
  local_disease VARCHAR(100),
  local_confidence DECIMAL(4,3),
  cloud_disease VARCHAR(100),
  cloud_severity VARCHAR(20),
  cloud_confidence DECIMAL(4,3),
  is_healthy BOOLEAN DEFAULT FALSE,
  cause TEXT,
  treatments JSONB,
  urgency VARCHAR(20),
  voice_summary TEXT,
  voice_audio_url TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_disease_scans_farm ON disease_scans (farm_id, scanned_at DESC);

CREATE TABLE IF NOT EXISTS yield_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID REFERENCES farms(id) ON DELETE SET NULL,
  crop VARCHAR(50),
  variety VARCHAR(100),
  planting_date DATE,
  area_acres DECIMAL(6,2),
  predicted_yield DECIMAL(6,2),
  confidence_low DECIMAL(6,2),
  confidence_high DECIMAL(6,2),
  factors_snapshot JSONB,
  weekly_recommendations JSONB,
  voice_summary TEXT,
  voice_audio_url TEXT,
  predicted_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_yield_farm ON yield_predictions (farm_id, predicted_at DESC);

CREATE TABLE IF NOT EXISTS sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
  sensor_type VARCHAR(30),
  value DECIMAL(10,3),
  unit VARCHAR(10),
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sensor_farm_type ON sensor_readings (farm_id, sensor_type, recorded_at DESC);

CREATE TABLE IF NOT EXISTS soil_cache (
  id SERIAL PRIMARY KEY,
  lat_rounded DECIMAL(5,2) NOT NULL,
  lon_rounded DECIMAL(5,2) NOT NULL,
  data JSONB NOT NULL,
  cached_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_soil_cache_coords ON soil_cache (lat_rounded, lon_rounded);

-- Demo seed data
INSERT INTO farmers (id, phone, name, language)
VALUES ('00000000-0000-0000-0000-000000000000', '+919999999999', 'Demo Farmer', 'en-IN')
ON CONFLICT (phone) DO NOTHING;

INSERT INTO farms (id, farmer_id, name, lat, lon, area_acres, crop_type, variety, irrigation_type)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'Demo Farm',
  12.9716, 77.5946, 2.0, 'Wheat', 'HD-2967', 'drip'
)
ON CONFLICT DO NOTHING;
