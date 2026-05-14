# AgriAI — Product Requirements Document
### Unified Smart Agriculture Platform: Crop Disease Detection + Yield Prediction
**Version:** 1.0.0 | **Status:** Production-Ready Draft | **Date:** May 2026
**Hackathon Track:** Smart Agriculture using ML

---

## Table of Contents

1. Executive Summary
2. Problem Statement
3. Vision & Mission
4. Goals & Success Metrics
5. User Personas
6. Product Overview
7. System Architecture
8. Feature Specifications
9. AI/ML Pipeline
10. Data Sources & Integration
11. API Design
12. Tech Stack
13. Non-Functional Requirements
14. Security & Privacy
15. Deployment Strategy
16. Hackathon Milestones
17. Risks & Mitigations
18. Appendix

---

## 1. Executive Summary

AgriAI is a production-grade, AI-powered smart agriculture platform that equips ground-level farmers with two life-changing capabilities: **real-time crop disease detection via live camera + voice feedback**, and **data-driven yield prediction** through multi-source environmental fusion. The platform operates as a unified mobile + web experience designed for low-tech farmers in India and emerging markets. Powered by a hybrid AI stack — local ML models for offline resilience and GPT-4o for real-time intelligent conversation — AgriAI functions as a 24/7 AI agronomist that sees what the farmer sees, speaks their language, and predicts what their harvest will yield.

---

## 2. Problem Statement

### 2.1 Crop Disease Detection
Crop diseases account for 20–40% of global agricultural production loss annually. Farmers in rural regions lack timely access to agronomists. By the time a disease is visually obvious and a specialist is reached, it is often too late for effective intervention. Current solutions require expensive lab testing or trained professionals — neither of which is accessible to a smallholder farmer in Karnataka, Bihar, or Punjab.

### 2.2 Yield Prediction
Farming decisions — from fertilizer investment to supply chain commitments — are made on intuition, not data. Without predictive models informed by weather patterns, soil conditions, and historical yield data, farmers are exposed to volatile production surprises that cascade into financial distress and food supply chain disruption.

### 2.3 Unified Gap
No existing solution addresses both problems in a single, voice-first, offline-capable, farmer-friendly platform built for the field — not the boardroom.

---

## 3. Vision & Mission

**Vision:** Every farmer, regardless of education or connectivity, has an AI agronomist available 24/7 in the palm of their hand.

**Mission:** Build a unified, multimodal AI platform that detects crop diseases in real time through a live camera feed, predicts yield with multi-source data fusion, and communicates findings through natural voice — making precision agriculture accessible to the world's 500 million smallholder farmers.

---

## 4. Goals & Success Metrics

### 4.1 Primary Goals
- Deploy a production-ready MVP within a 36-hour hackathon window
- Demonstrate live disease detection with ≥85% accuracy on 10 major crop diseases
- Show yield prediction with ≤15% mean absolute percentage error (MAPE)
- Deliver real-time voice responses in under 3 seconds end-to-end

### 4.2 Key Performance Indicators (KPIs)

| Metric | Target | Measurement Method |
|---|---|---|
| Disease detection accuracy | ≥85% top-1 | Holdout test set (PlantVillage dataset) |
| Yield prediction MAPE | ≤15% | Cross-validation on historical data |
| Voice response latency | ≤3 seconds | P95 end-to-end time |
| Offline detection availability | 100% | No network = local model runs |
| App cold start time | ≤4 seconds | Android benchmark |
| Language support (MVP) | 3 languages | Hindi, Kannada, English |
| Camera frame analysis FPS | ≥2 FPS | Mobile benchmark |

---

## 5. User Personas

### Persona 1 — Ramu, 42, Wheat Farmer, Madhya Pradesh
- Owns 3 acres of wheat, uses a mid-range Android phone
- Reads at a 6th-grade level, prefers voice and visuals over text
- Has 2G/3G connectivity, often spotty in the field
- Pain point: Lost 40% of yield to rust disease last season because he couldn't identify it early
- Needs: Point phone at plant → get instant voice answer → act immediately

### Persona 2 — Kavitha, 35, Vegetable Farmer, Karnataka
- Grows tomatoes and chillies across 5 acres
- Uses WhatsApp daily, comfortable with smartphones
- Understands basic Kannada and some Hindi
- Pain point: Doesn't know when to sell — waits too long and oversupply crashes prices
- Needs: Yield forecast for next 30–60 days, integrated with weather data

### Persona 3 — Suresh, 50, Cotton Cooperative Manager, Gujarat
- Manages 30 farmer members, submits reports to state agriculture dept
- Uses web browser on laptop once a week
- Pain point: No aggregated view of member farm health and predicted collective yield
- Needs: Web dashboard showing heat maps, disease alerts, aggregate yield forecasts

---

## 6. Product Overview

### 6.1 Platform Components

```
AgriAI Platform
├── Mobile App (Android-first, React Native)
│   ├── Live Camera AI Mode  ← Core Feature
│   ├── Yield Prediction Dashboard
│   ├── Farm Profile & History
│   └── Offline Mode (Local ML)
├── Web Dashboard (React + Next.js)
│   ├── Cooperative/Manager View
│   ├── Analytics & Reports
│   └── Map View (Field Heat Maps)
└── Backend (FastAPI)
    ├── Disease Detection Service
    ├── Yield Prediction Service
    ├── Weather & Soil Data Ingestion
    ├── IoT Data Gateway (MQTT)
    └── AI Orchestration Layer (GPT-4o + Local)
```

### 6.2 The Live Camera AI Mode — Flagship Experience

This is the hero feature of AgriAI. Inspired by Gemini Live, the farmer opens the app, taps "Scan Field", and the phone camera becomes a live window into their crop. The AI:
1. Continuously analyzes the camera frame (2 FPS local inference)
2. On detection confidence >70%, triggers a GPT-4o multimodal API call with the frame
3. GPT-4o returns a structured diagnosis with severity, cause, and treatment
4. Text-to-Speech converts the response to the farmer's language in real time
5. The farmer hears: *"I can see early signs of powdery mildew on your tomato leaves. Spray sulfur-based fungicide within 48 hours. This affects about 20% of visible leaves."*

---

## 7. System Architecture

### 7.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    FARMER'S DEVICE                       │
│  ┌─────────────┐    ┌──────────────┐   ┌─────────────┐ │
│  │ Camera Feed │───▶│ TFLite Model │──▶│  Local DB   │ │
│  │  (Live)     │    │ (Offline AI) │   │  (SQLite)   │ │
│  └─────────────┘    └──────┬───────┘   └─────────────┘ │
│                            │ IF ONLINE                   │
└────────────────────────────┼────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────┐
│                    AGRI-AI BACKEND                       │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │  AI Gateway  │  │  Yield Pred  │  │  Data Ingress │ │
│  │  (FastAPI)   │  │  Service     │  │  Service      │ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬────────┘ │
│         │                  │                  │          │
│  ┌──────▼───────────────────▼──────┐  ┌──────▼────────┐ │
│  │        PostgreSQL + Redis       │  │  MQTT Broker  │ │
│  └─────────────────────────────────┘  └───────────────┘ │
└─────────────────────────────────────────────────────────┘
              │                    │
    ┌─────────▼────────┐  ┌────────▼─────────┐
    │   OpenAI GPT-4o  │  │ OpenWeatherMap / │
    │   Vision + TTS   │  │ SoilGrids API    │
    └──────────────────┘  └──────────────────┘
```

### 7.2 Data Flow — Live Camera Disease Detection

```
Camera Frame (JPEG, 480p)
    │
    ▼
[TFLite ResNet50 — Local]
    ├── Confidence < 70% → Continue scanning
    └── Confidence ≥ 70% ──────────────────────────▶
                                                    │
                            [Frame + Metadata sent to API Gateway]
                                                    │
                                                    ▼
                                    [GPT-4o Vision API Call]
                                    System: "You are an expert agronomist..."
                                    User: [image + "Crop type: Tomato, Location: Karnataka"]
                                                    │
                                                    ▼
                                    [Structured JSON Response]
                                    { disease, severity, confidence,
                                      cause, treatment, urgency }
                                                    │
                                                    ▼
                                    [TTS Engine — Google TTS / OpenAI TTS]
                                    Language: Kannada / Hindi / English
                                                    │
                                                    ▼
                                    [Voice Playback on Device]
                                    + Visual Card on Screen
```

### 7.3 Data Flow — Yield Prediction

```
Input Sources
    ├── OpenWeatherMap API (7-day + historical)
    ├── SoilGrids/ISRIC API (soil type, pH, nutrients)
    ├── Manual Input (crop variety, planting date, area)
    └── IoT Sensors (MQTT — moisture, temperature, NPK)
            │
            ▼
    [Data Fusion Layer — FastAPI]
    Feature Engineering:
    - GDD (Growing Degree Days)
    - ETo (Evapotranspiration)
    - NDVI proxy from user images
    - Soil moisture index
            │
            ▼
    [Yield Prediction Model]
    XGBoost Regressor (primary)
    + LSTM for time-series weather patterns
    + Ensemble average
            │
            ▼
    [Output]
    Predicted yield (tons/acre ± confidence interval)
    + Factor analysis (what's helping, what's hurting)
    + Recommendations (fertilizer, irrigation adjustments)
    + Voice summary via TTS
```

---

## 8. Feature Specifications

### 8.1 Feature 1: Live Camera AI Mode (P0 — Must Have)

**Description:** Real-time crop health analysis via live camera feed with voice output.

**User Story:** As a farmer, I want to point my phone at a plant and immediately hear what's wrong with it, so I can take action before the disease spreads.

**Acceptance Criteria:**
- Camera activates within 1 second of tapping "Scan"
- Local TFLite model runs inference at ≥2 FPS without draining battery excessively
- When local model confidence ≥70%, cloud API call fires within 500ms
- Voice response plays within 3 seconds of frame capture
- Works fully offline (local model only) with degraded-but-functional output
- Supports 10 crop diseases at launch (see Appendix A)
- Supports 5 crop types at launch: Tomato, Wheat, Rice, Cotton, Maize
- Displays visual overlay card with disease name, severity badge (Low/Medium/High/Critical), and action steps
- User can tap "Tell me more" for extended voice explanation
- Session history saved locally with thumbnails

**UI Behavior:**
- Default camera view with green crop-detection bounding box
- Pulsing ring animation when analysis is running
- Voice waveform animation during speech playback
- Pause/mute button always visible
- Emergency "Call KCC Helpline" button (1800-180-1551) visible at all times

**Error Handling:**
- No internet → local model runs, banner: "Offline mode — basic detection active"
- Poor lighting → "Move to better lighting for accurate results"
- Non-plant object detected → "Point camera at your crop leaves for best results"
- GPT-4o timeout (>5s) → fallback to local model result with TTS

---

### 8.2 Feature 2: Yield Prediction Engine (P0 — Must Have)

**Description:** Farmers input crop and farm details; the system fuses multiple data sources to predict yield 30–90 days out.

**User Story:** As a farmer, I want to know how much crop I'll produce this season so I can decide how much to sell in advance and plan my expenses.

**Acceptance Criteria:**
- Onboarding form captures: crop type, variety, planting date, farm area (acres), irrigation type, fertilizer schedule
- System auto-fetches weather data based on GPS location (OpenWeatherMap)
- System auto-fetches soil data based on GPS coordinates (SoilGrids API)
- If IoT sensors connected via MQTT, real-time sensor data overrides static soil estimates
- Prediction displayed as: "Expected yield: 4.2 ± 0.6 tons/acre"
- Factor breakdown shown: Top 3 positive factors, Top 3 risk factors
- Yield trend chart for the season (line chart, weeks on X-axis)
- Weekly recommendation card: "This week — increase irrigation by 20% due to forecasted dry spell"
- Voice summary of prediction: 30-second audio brief
- Export prediction as PDF report

**Prediction Model Details:**
- Primary: XGBoost Regressor trained on ICRISAT + FAO historical datasets
- Weather features: temperature (min/max/avg), rainfall, humidity, solar radiation, wind speed
- Soil features: pH, organic carbon, nitrogen, phosphorus, potassium, texture class
- Agronomic features: crop variety encoding, days-to-maturity, planting density, irrigation method
- Time-series: 14-day rolling weather averages via LSTM sub-model
- Ensemble: 0.7 * XGBoost + 0.3 * LSTM final blend

---

### 8.3 Feature 3: Farm Profile & History (P1 — Should Have)

**Description:** Persistent farm profile that stores all past scans, predictions, and actions taken.

**Acceptance Criteria:**
- Farmer creates a profile with name, location (GPS-auto or manual), and farm plots
- Each plot has name, area, current crop, planting date
- Disease scan history with thumbnails, date, diagnosis, and treatment record
- Yield history per season with comparison to prediction accuracy
- Simple calendar view: planting events, spray schedules, harvest window
- All data syncs to cloud when online, stored locally when offline (SQLite)

---

### 8.4 Feature 4: Voice-First Interface (P0 — Must Have)

**Description:** Every output in the app can be delivered as voice. Farmers who can't read can use AgriAI entirely through audio.

**Acceptance Criteria:**
- Every screen has a "Listen" button that reads out key content
- Language selection in onboarding: English, Hindi, Kannada (MVP), expandable to 22 Indian languages
- TTS engine: OpenAI TTS-1 (online), Google TTS Android (offline fallback)
- Natural pacing: not robotic. Use OpenAI's `shimmer` or `nova` voice
- Speech rate adjustable (0.75x, 1x, 1.25x, 1.5x)
- Voice input for yield form: "I planted wheat on March 15th on 2 acres" → NLP parses and fills form

---

### 8.5 Feature 5: Web Dashboard — Cooperative View (P1 — Should Have)

**Description:** Browser-based dashboard for cooperative managers and agronomists overseeing multiple farms.

**Acceptance Criteria:**
- Login with email (JWT-based auth)
- Aggregate view: total farms monitored, active disease alerts, aggregate yield forecast
- Map view (Leaflet.js): farm plots as polygons, color-coded by disease risk
- Disease outbreak heatmap: if 3+ farms in proximity report same disease → auto-alert
- Yield forecast table: farm-by-farm prediction with sortable columns
- Export CSV and PDF reports
- Alert system: email + push notification when new disease detected on a member's farm

---

### 8.6 Feature 6: IoT Sensor Integration (P2 — Nice to Have / Simulated for Hackathon)

**Description:** Real-time soil and microclimate data from physical sensors sent to platform via MQTT.

**Hackathon approach:** Simulate sensor data with a mock MQTT publisher script. Demonstrate the full data pipeline.

**Real-world sensors supported:**
- Soil moisture (capacitive sensors)
- Soil temperature
- NPK sensor (nitrogen, phosphorus, potassium)
- Ambient temperature & humidity (DHT22)
- Lux/light intensity

**MQTT Topic Structure:**
```
agri/{farm_id}/sensors/moisture
agri/{farm_id}/sensors/temperature
agri/{farm_id}/sensors/npk
agri/{farm_id}/sensors/humidity
```

---

## 9. AI/ML Pipeline

### 9.1 Disease Detection Model

**Model:** MobileNetV3-Large fine-tuned on PlantVillage Dataset
- 87,000 labeled images, 38 classes (14 crops, various disease/healthy combos)
- Fine-tuned using transfer learning on top 3 layers
- Quantized to INT8 using TensorFlow Lite for mobile deployment
- Model size: ~8MB (TFLite), runs on CPU (no GPU required)
- Inference speed: ~120ms per frame on mid-range Android (Snapdragon 665+)

**Training Pipeline:**
```
PlantVillage Dataset
    │
    ▼
Data Augmentation (rotation, flip, color jitter, blur)
    │
    ▼
MobileNetV3-Large (ImageNet pretrained)
    │
    ▼
Fine-tune top layers (3 epochs, lr=1e-4)
    │
    ▼
INT8 Quantization via TFLite Converter
    │
    ▼
On-Device Deployment (.tflite file bundled in APK)
```

**Cloud Enhancement (GPT-4o):**
When local model detects disease with ≥70% confidence, a GPT-4o Vision call provides:
- More nuanced diagnosis with environmental context
- Treatment protocol with local product names
- Severity staging (BBCH scale)
- Cross-disease differential diagnosis

**System Prompt for GPT-4o Disease Agent:**
```
You are AgriAI, an expert agronomist assistant for smallholder farmers in India.
Given an image of a crop leaf or plant, you must:
1. Identify the disease or confirm healthy status
2. Estimate severity: Early / Moderate / Severe / Critical
3. Explain the cause in 1 simple sentence
4. Give 2-3 actionable treatment steps using products available in Indian markets
5. State urgency: Immediate / This Week / Monitor

Respond ONLY as JSON:
{
  "disease": "string",
  "crop": "string",
  "healthy": boolean,
  "severity": "Early|Moderate|Severe|Critical",
  "confidence": 0.0-1.0,
  "cause": "string",
  "treatments": ["step1", "step2", "step3"],
  "urgency": "Immediate|This Week|Monitor",
  "voice_summary": "short 2-sentence voice-friendly summary"
}
Context: Crop type: {crop_type}, Location: {location}, Season: {season}
```

---

### 9.2 Yield Prediction Model

**Primary Model:** XGBoost Regressor
- Trained on ICRISAT crop yield dataset (India, 2000–2023)
- FAO GAEZ agro-ecological zone data
- 47 input features after engineering
- MAE: ~0.3 tons/acre on holdout, MAPE: ~12%

**Secondary Model:** LSTM (Keras)
- Input: 14-day rolling weather window (7 weather features × 14 days = 98 inputs)
- Output: yield adjustment factor (+/- % from baseline)
- Used to capture dynamic weather trajectory

**Feature Engineering:**
```python
features = {
    # Weather (from OpenWeatherMap)
    'gdd_accumulated': growing_degree_days(tmin, tmax, base=10),
    'rainfall_30d': rolling_sum(precip, 30),
    'drought_stress_index': vapor_pressure_deficit(temp, humidity),
    'solar_radiation_avg': avg(solar_rad, 30),

    # Soil (from SoilGrids API)
    'soil_ph': ph_value,
    'organic_carbon': soc_content,
    'available_water_capacity': awc,
    'clay_fraction': clay_pct,

    # Farmer Input
    'crop_variety_encoded': label_encoding(variety),
    'planting_density': seeds_per_sqm,
    'irrigation_type': {drip: 2, flood: 1, rainfed: 0},
    'fertilizer_score': npk_adequacy_index(n, p, k, crop_type),

    # Temporal
    'days_since_planting': (today - planting_date).days,
    'season': {kharif: 0, rabi: 1, zaid: 2},
    'year': year  # for trend capture
}
```

---

## 10. Data Sources & Integration

### 10.1 Weather Data — OpenWeatherMap API

- **Endpoint:** `api.openweathermap.org/data/3.0/onecall`
- **Data:** Current, hourly forecast (48h), daily forecast (8 days), historical (1-year free tier)
- **Free Tier:** 1,000 calls/day
- **Caching:** Redis cache with 30-min TTL per GPS coordinate (rounded to 2 decimal places)
- **Fallback:** Visual Crossing Weather API (free tier 1,000 records/day)

### 10.2 Soil Data — SoilGrids (ISRIC)

- **Endpoint:** `rest.isric.org/soilgrids/v2.0/properties/query`
- **Data:** pH, SOC, clay%, sand%, silt%, bulk density, AWC at 7 depth intervals
- **Free Tier:** Fully free, rate-limited to ~5 req/sec
- **Caching:** PostgreSQL cache with 90-day TTL (soil data rarely changes)
- **Fallback:** Static lookup table by Indian agro-ecological zone (12 zones)

### 10.3 IoT Sensor Data — MQTT

- **Broker:** Eclipse Mosquitto (self-hosted, or HiveMQ Cloud free tier)
- **Protocol:** MQTT v5 over WebSocket
- **Simulated in Hackathon:** Python publisher script emitting realistic sensor noise using Gaussian distributions around typical seasonal values
- **Schema per message:**
```json
{
  "farm_id": "uuid",
  "sensor_type": "moisture|temperature|npk|humidity",
  "value": 67.3,
  "unit": "%",
  "timestamp": "ISO8601"
}
```

### 10.4 Historical Crop Yield Data

- **ICRISAT Village Dynamics Study (South Asia)** — free download
- **data.gov.in** — District-level crop production statistics (2001–2022)
- **FAO STAT** — Country-level yield benchmarks
- Pre-processed into PostgreSQL with crop/district/year/yield schema

---

## 11. API Design

### 11.1 Base URL
`https://api.agri-ai.io/v1` (production) | `http://localhost:8000/v1` (dev)

### 11.2 Authentication
JWT Bearer token. `POST /auth/token` with `{phone, otp}`. OTP delivered via SMS (MSG91 / Twilio free trial).

### 11.3 Core Endpoints

```
POST   /disease/analyze          # Upload image → get disease diagnosis
POST   /disease/live-frame       # Send live frame → streaming response
GET    /disease/history/{farm_id} # Get past scan history

POST   /yield/predict            # Run yield prediction for a farm
GET    /yield/forecast/{farm_id} # Get current season forecast
GET    /yield/history/{farm_id}  # Past season predictions vs actual

POST   /farms                    # Create farm profile
GET    /farms/{farm_id}          # Get farm details
PATCH  /farms/{farm_id}          # Update farm details
GET    /farms/{farm_id}/plots    # List all plots

GET    /weather/current          # ?lat=&lon= → current weather
GET    /weather/forecast         # ?lat=&lon= → 7-day forecast
GET    /soil/data                # ?lat=&lon= → soil properties

POST   /iot/ingest               # Sensor data ingestion endpoint
GET    /iot/latest/{farm_id}     # Latest sensor readings

GET    /alerts/{farm_id}         # Disease and weather alerts
POST   /auth/register
POST   /auth/token
POST   /auth/refresh
```

### 11.4 Disease Analysis Response Schema

```json
{
  "scan_id": "uuid",
  "timestamp": "ISO8601",
  "farm_id": "uuid",
  "local_model": {
    "disease": "Tomato Late Blight",
    "confidence": 0.82,
    "model_version": "mobilenetv3-v1.2"
  },
  "cloud_analysis": {
    "disease": "Phytophthora infestans (Late Blight)",
    "healthy": false,
    "severity": "Moderate",
    "confidence": 0.91,
    "cause": "Fungal infection caused by wet, humid conditions",
    "treatments": [
      "Remove and destroy affected leaves immediately",
      "Spray Mancozeb 75% WP at 2g/liter water",
      "Improve field drainage and reduce overhead irrigation"
    ],
    "urgency": "This Week",
    "voice_summary": "Your tomato plant has moderate late blight. Spray Mancozeb within the next few days and remove infected leaves."
  },
  "voice_audio_url": "https://cdn.agri-ai.io/audio/{scan_id}.mp3",
  "affected_area_estimate": "~25% of visible leaves",
  "image_url": "https://cdn.agri-ai.io/scans/{scan_id}.jpg"
}
```

### 11.5 Yield Prediction Response Schema

```json
{
  "prediction_id": "uuid",
  "farm_id": "uuid",
  "generated_at": "ISO8601",
  "crop": "Wheat",
  "variety": "HD-2967",
  "harvest_window": { "start": "2026-03-20", "end": "2026-04-05" },
  "prediction": {
    "yield_tons_per_acre": 4.2,
    "confidence_interval": [3.6, 4.8],
    "total_expected_tons": 12.6,
    "confidence_level": "Medium"
  },
  "factors": {
    "positive": [
      { "factor": "Adequate soil nitrogen", "impact": "+8%" },
      { "factor": "Favorable rainfall forecast", "impact": "+5%" },
      { "factor": "Optimal planting date", "impact": "+4%" }
    ],
    "negative": [
      { "factor": "Low soil organic carbon", "impact": "-6%" },
      { "factor": "Predicted dry spell (Week 8)", "impact": "-4%" }
    ]
  },
  "weekly_recommendations": [
    {
      "week": 8,
      "action": "Increase irrigation to 40mm — dry spell forecasted",
      "priority": "High"
    }
  ],
  "voice_summary": "Based on your field data and weather forecast, expect around 4.2 tons per acre of wheat this season. Your soil nitrogen is a strong point. Watch out for the dry spell in week 8 — irrigate extra then.",
  "voice_audio_url": "https://cdn.agri-ai.io/audio/{prediction_id}.mp3"
}
```

---

## 12. Tech Stack

### 12.1 Mobile App

| Layer | Technology | Rationale |
|---|---|---|
| Framework | React Native 0.74 | Cross-platform, large ecosystem |
| Camera | react-native-vision-camera | Best-in-class live camera access |
| Local ML | TensorFlow Lite (react-native-fast-tflite) | Runs models on-device, no network needed |
| Offline DB | WatermelonDB (SQLite) | Optimized for React Native, sync-capable |
| State | Zustand | Lightweight, no boilerplate |
| Navigation | React Navigation v6 | Standard, stable |
| Voice (TTS) | react-native-tts + OpenAI TTS | Native fallback + cloud quality |
| Voice (STT) | @react-native-voice/voice | For voice form input |
| HTTP | Axios + React Query | Caching, background refresh |
| Maps | react-native-maps | Farm plot visualization |
| Charts | Victory Native | Yield trend charts |

### 12.2 Web Dashboard

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR, fast, modern |
| UI | Tailwind CSS + shadcn/ui | Rapid, beautiful UI |
| Maps | Leaflet.js + react-leaflet | Free, powerful |
| Charts | Recharts | Declarative, React-native |
| State | Zustand | Shared with mobile logic |
| Auth | NextAuth.js | JWT + session management |

### 12.3 Backend

| Layer | Technology | Rationale |
|---|---|---|
| API Framework | FastAPI (Python 3.11) | Fast, async, OpenAPI docs auto-generated |
| ML Runtime | scikit-learn, XGBoost, TensorFlow | Yield prediction pipeline |
| Task Queue | Celery + Redis | Async model inference |
| Database | PostgreSQL 16 (primary) + Redis 7 (cache) | Reliable OLTP + fast cache |
| Object Storage | Cloudflare R2 (free 10GB) | Images, audio files |
| IoT Broker | HiveMQ Cloud (free tier) | Managed MQTT |
| Auth | PyJWT + bcrypt | Token-based auth |
| Validation | Pydantic v2 | Data schemas |

### 12.4 AI Services

| Service | Provider | Usage | Cost |
|---|---|---|---|
| Vision + Reasoning | OpenAI GPT-4o | Live disease analysis, NLP form input | ~$0.01/scan |
| Text-to-Speech | OpenAI TTS-1 | Voice output | ~$0.015/1K chars |
| Real-time voice fallback | Google Cloud TTS | Offline / cheaper fallback | Free tier 1M chars/mo |
| Local Disease Model | TFLite MobileNetV3 | On-device inference | Free |
| Yield ML | XGBoost + LSTM | Server-side prediction | Free |
| Weather | OpenWeatherMap | Weather data | Free 1K calls/day |
| Soil | ISRIC SoilGrids | Soil data | Free |
| Supplemental LLM | Groq (Llama 3.1) | Free fallback for text reasoning | Free |

### 12.5 Infrastructure

| Component | Service | Plan |
|---|---|---|
| Backend Hosting | Railway.app | Starter ($5/mo or free trial) |
| Database | Railway PostgreSQL | Included |
| Redis | Railway Redis | Included |
| Frontend | Vercel | Free tier |
| CDN / Storage | Cloudflare R2 | Free 10GB |
| Domain | Freenom or Cloudflare | Free |

---

## 13. Non-Functional Requirements

### 13.1 Performance
- API P95 response time: ≤500ms for data endpoints, ≤3s for AI endpoints
- Mobile app launch to camera active: ≤4 seconds
- Offline local model inference: ≤200ms per frame
- Database query P95: ≤50ms with indexes

### 13.2 Reliability
- Backend uptime target: 99.5% (hackathon), 99.9% (production)
- Offline-first design: all core features degraded but functional without internet
- Auto-retry: 3 retries with exponential backoff on GPT-4o calls
- Circuit breaker: if GPT-4o fails 5 consecutive calls, switch to local-only mode for 60 seconds

### 13.3 Scalability
- Stateless FastAPI instances (scale horizontally)
- Redis for session state and prediction caching
- Celery workers for ML inference (scale independently)
- Database connection pooling via pgBouncer

### 13.4 Accessibility
- Minimum font size: 16sp on mobile
- All critical actions accessible by voice
- High-contrast UI mode for field use in bright sunlight
- Screen reader (TalkBack Android) compatibility for key screens
- Works on Android 8.0+ (API 26+), covers ~95% of Indian smartphone market

### 13.5 Internationalization (i18n)
- All UI strings externalized to JSON locale files
- RTL support skeleton (for future Urdu/Arabic)
- Date/number formatting per locale
- MVP: en-IN, hi-IN, kn-IN

---

## 14. Security & Privacy

### 14.1 Data Classification

| Data Type | Classification | Storage | Retention |
|---|---|---|---|
| Farm location (GPS) | Sensitive | Encrypted at rest | 5 years |
| Crop scan images | Confidential | Cloudflare R2, farmer-owned | 1 year unless deleted |
| Yield data | Confidential | PostgreSQL, AES-256 | 5 years |
| IoT sensor streams | Internal | Redis FIFO, 30-day retention | 30 days |
| Phone number | PII | PostgreSQL, hashed | Account lifetime |

### 14.2 Security Controls
- HTTPS/TLS 1.3 everywhere. No HTTP in production.
- JWT tokens: 1-hour access token, 30-day refresh token
- All API endpoints require auth except `/auth/*` and `/health`
- Image uploads: malware scan via ClamAV before storage
- Rate limiting: 100 req/min per API key (Redis sliding window)
- CORS: whitelist only app domains
- Farmer owns their data: full export and delete available in settings
- GPT-4o calls: images not retained by OpenAI (use `store: false`)
- No farmer data used for model training without explicit consent

### 14.3 Compliance Considerations
- DPDP Act 2023 (India): consent management, data localization for India users
- Data stored in `ap-south-1` (Mumbai) region where possible

---

## 15. Deployment Strategy

### 15.1 Hackathon Deployment (36-hour target)

```
Phase 1 (Hours 0–12): Core Backend + Local ML
├── FastAPI backend deployed on Railway
├── PostgreSQL + Redis provisioned
├── TFLite disease model integrated
├── OpenWeatherMap + SoilGrids connected
└── Basic disease detection endpoint live

Phase 2 (Hours 12–24): Mobile App + Voice
├── React Native app — camera + TFLite integration
├── GPT-4o vision API connected
├── TTS voice output working
├── Yield prediction model deployed
└── Farm profile + history working

Phase 3 (Hours 24–36): Polish + Demo
├── Web dashboard (read-only views)
├── IoT mock data pipeline running
├── End-to-end demo flow rehearsed
├── README + API docs finalized
└── APK build for demo device
```

### 15.2 Docker Compose (Development)

```yaml
version: '3.9'
services:
  api:
    build: ./backend
    ports: ["8000:8000"]
    environment:
      - DATABASE_URL=postgresql://agri:pass@db/agridb
      - REDIS_URL=redis://redis:6379
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - WEATHER_API_KEY=${WEATHER_API_KEY}
    depends_on: [db, redis]

  db:
    image: postgres:16
    environment:
      POSTGRES_DB: agridb
      POSTGRES_USER: agri
      POSTGRES_PASSWORD: pass
    volumes: ["pgdata:/var/lib/postgresql/data"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  mqtt:
    image: eclipse-mosquitto:2
    ports: ["1883:1883", "9001:9001"]

  iot-simulator:
    build: ./iot-simulator
    environment:
      - MQTT_BROKER=mqtt
      - FARM_IDS=farm-001,farm-002

volumes:
  pgdata:
```

### 15.3 CI/CD (Post-Hackathon)
- GitHub Actions: lint → test → build → deploy on merge to `main`
- Mobile: EAS Build (Expo) for OTA updates and APK distribution
- Backend: Railway auto-deploy from `main` branch

---

## 16. Hackathon Milestones

| Milestone | Target Time | Owner | Status |
|---|---|---|---|
| Repo initialized, env variables set | Hour 1 | All | ⬜ |
| Backend skeleton + health endpoint | Hour 2 | Backend | ⬜ |
| PostgreSQL schema migrated | Hour 3 | Backend | ⬜ |
| TFLite disease model bundled (Android) | Hour 4 | ML | ⬜ |
| Live camera + local inference working | Hour 7 | Mobile | ⬜ |
| GPT-4o vision API integrated | Hour 9 | Backend + Mobile | ⬜ |
| TTS voice output end-to-end | Hour 11 | Mobile | ⬜ |
| Weather + Soil APIs connected | Hour 12 | Backend | ⬜ |
| Yield prediction model serving | Hour 15 | ML + Backend | ⬜ |
| Yield UI with charts + voice | Hour 18 | Mobile | ⬜ |
| Farm profile + history screens | Hour 20 | Mobile | ⬜ |
| IoT mock simulator running | Hour 22 | Backend | ⬜ |
| Web dashboard MVP | Hour 26 | Frontend | ⬜ |
| Full demo flow end-to-end tested | Hour 30 | All | ⬜ |
| README, slides, APK ready | Hour 34 | All | ⬜ |
| Buffer / final polish | Hours 34–36 | All | ⬜ |

---

## 17. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| GPT-4o API rate limits / latency | Medium | High | Implement queue + fallback to local model + Groq |
| TFLite model accuracy < 70% | Low | High | Use pre-validated PlantVillage checkpoints |
| OpenWeatherMap free tier exceeded | Low | Medium | Cache aggressively in Redis + Visual Crossing fallback |
| Mobile camera performance issues | Medium | High | Reduce inference to 1 FPS if battery < 20% |
| Internet unavailable during demo | Medium | Critical | Full offline demo mode with pre-recorded scenario |
| GPT-4o vision misidentifies disease | Medium | High | Always show local model confidence + "Consult agronomist" disclaimer |
| App crash on demo device | Low | Critical | APK pre-tested on 3 Android devices, backup Expo Go build |
| Time overrun on hackathon | High | High | P2 features cut first (IoT live, web dashboard) |

---

## 18. Appendix

### Appendix A — Supported Crop Diseases at Launch

| # | Crop | Disease | Pathogen |
|---|---|---|---|
| 1 | Tomato | Late Blight | Phytophthora infestans |
| 2 | Tomato | Early Blight | Alternaria solani |
| 3 | Tomato | Leaf Mold | Fulvia fulva |
| 4 | Wheat | Rust (Yellow) | Puccinia striiformis |
| 5 | Wheat | Powdery Mildew | Blumeria graminis |
| 6 | Rice | Blast | Magnaporthe oryzae |
| 7 | Rice | Brown Spot | Helminthosporium oryzae |
| 8 | Cotton | Bacterial Blight | Xanthomonas citri |
| 9 | Maize | Gray Leaf Spot | Cercospora zeae-maydis |
| 10 | Maize | Northern Leaf Blight | Setosphaeria turcica |

### Appendix B — Recommended Free APIs for Hackathon

| API | Purpose | Free Tier | URL |
|---|---|---|---|
| OpenWeatherMap | Weather | 1K calls/day | openweathermap.org |
| ISRIC SoilGrids | Soil data | Unlimited | rest.isric.org |
| Google AI Studio | Gemini 2.0 Flash | 1M tokens/day | aistudio.google.com |
| Groq API | Llama 3.1 text | 14K req/day | groq.com |
| HuggingFace Inference | Vision models | Free tier | huggingface.co |
| HiveMQ Cloud | MQTT broker | Free 10 devices | hivemq.com |
| Cloudflare R2 | Object storage | 10GB free | cloudflare.com |
| Railway | Backend hosting | $5 credit trial | railway.app |

### Appendix C — Environment Variables Required

```bash
# AI
OPENAI_API_KEY=sk-...
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=...

# Data APIs
OPENWEATHERMAP_API_KEY=...

# Database
DATABASE_URL=postgresql://...
REDIS_URL=redis://...

# Storage
CLOUDFLARE_R2_BUCKET=...
CLOUDFLARE_R2_ACCESS_KEY=...
CLOUDFLARE_R2_SECRET_KEY=...

# Auth
JWT_SECRET=...
JWT_EXPIRY_HOURS=1

# MQTT
MQTT_BROKER_URL=...
MQTT_USERNAME=...
MQTT_PASSWORD=...

# App
APP_ENV=production
ALLOWED_ORIGINS=https://agri-ai.io,https://app.agri-ai.io
```

### Appendix D — Database Schema (Key Tables)

```sql
-- Farmers
CREATE TABLE farmers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) UNIQUE NOT NULL,
  name VARCHAR(100),
  language CHAR(5) DEFAULT 'hi-IN',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Farms & Plots
CREATE TABLE farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES farmers(id),
  name VARCHAR(100),
  lat DECIMAL(9,6),
  lon DECIMAL(9,6),
  area_acres DECIMAL(8,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disease Scans
CREATE TABLE disease_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID REFERENCES farms(id),
  image_url TEXT,
  local_disease VARCHAR(100),
  local_confidence DECIMAL(4,3),
  cloud_disease VARCHAR(100),
  cloud_severity VARCHAR(20),
  treatments JSONB,
  voice_audio_url TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

-- Yield Predictions
CREATE TABLE yield_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID REFERENCES farms(id),
  crop VARCHAR(50),
  variety VARCHAR(100),
  planting_date DATE,
  predicted_yield DECIMAL(6,2),
  confidence_low DECIMAL(6,2),
  confidence_high DECIMAL(6,2),
  features_snapshot JSONB,
  voice_audio_url TEXT,
  predicted_at TIMESTAMPTZ DEFAULT NOW()
);

-- IoT Sensor Readings
CREATE TABLE sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  farm_id UUID REFERENCES farms(id),
  sensor_type VARCHAR(30),
  value DECIMAL(10,3),
  unit VARCHAR(10),
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX ON sensor_readings (farm_id, sensor_type, recorded_at DESC);
```

---

*AgriAI PRD v1.0.0 — Built for the Smart Agriculture ML Hackathon*
*For questions, contact the product team. This document is the single source of truth.*
