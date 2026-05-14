import axios, { AxiosInstance } from 'axios';
import NetInfo from '@react-native-community/netinfo';

const API_BASE = __DEV__
  ? 'http://10.0.2.2:8000'  // Android emulator localhost
  : 'https://api.agri-ai.io';

export const DEMO_FARM_ID = '00000000-0000-0000-0000-000000000001';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export async function isOnline(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return state.isConnected === true && state.isInternetReachable !== false;
}

export interface DiseaseAnalysisResult {
  scan_id: string;
  local_model: { disease: string; confidence: number; model_version: string };
  cloud_analysis: {
    disease: string;
    crop: string;
    healthy: boolean;
    severity: 'Early' | 'Moderate' | 'Severe' | 'Critical' | 'None';
    confidence: number;
    cause: string;
    treatments: string[];
    urgency: 'Immediate' | 'This Week' | 'Monitor';
    voice_summary: string;
    source: string;
  };
  voice_audio_url: string;
  image_url: string;
  affected_area_estimate: string;
}

export interface YieldPredictionResult {
  prediction_id: string;
  crop: string;
  variety: string;
  harvest_window: { start: string; end: string; days_remaining: number };
  prediction: {
    yield_tons_per_acre: number;
    confidence_interval: [number, number];
    total_expected_tons: number;
    confidence_level: string;
  };
  factors: {
    positive: Array<{ factor: string; impact: string }>;
    negative: Array<{ factor: string; impact: string }>;
  };
  weekly_recommendations: Array<{ week: number; action: string; priority: string }>;
  voice_summary: string;
  voice_audio_url: string;
  weather_used: { temperature: number; rainfall_14d: number; source: string };
  soil_used: { ph: number; organic_carbon: number; texture: string };
}

export async function analyzeDiseaseImage(params: {
  imageUri: string;
  cropType: string;
  lat: number;
  lon: number;
  season: string;
  localDisease: string;
  localConfidence: number;
  farmId?: string;
}): Promise<DiseaseAnalysisResult> {
  const formData = new FormData();
  formData.append('image', {
    uri: params.imageUri,
    type: 'image/jpeg',
    name: 'scan.jpg',
  } as any);
  formData.append('crop_type', params.cropType);
  formData.append('lat', String(params.lat));
  formData.append('lon', String(params.lon));
  formData.append('season', params.season);
  formData.append('local_disease', params.localDisease);
  formData.append('local_confidence', String(params.localConfidence));
  formData.append('farm_id', params.farmId ?? DEMO_FARM_ID);

  const response = await api.post('/v1/disease/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 15000,
  });
  return response.data;
}

export async function predictYield(params: {
  crop: string;
  variety: string;
  plantingDate: string;
  areaAcres: number;
  lat: number;
  lon: number;
  irrigation: string;
  nFertilizer?: number;
  pFertilizer?: number;
  kFertilizer?: number;
  farmId?: string;
  iotMoisture?: number;
}): Promise<YieldPredictionResult> {
  const response = await api.post('/v1/yield/predict', {
    crop: params.crop,
    variety: params.variety,
    planting_date: params.plantingDate,
    area_acres: params.areaAcres,
    lat: params.lat,
    lon: params.lon,
    irrigation: params.irrigation,
    n_fertilizer: params.nFertilizer ?? 80,
    p_fertilizer: params.pFertilizer ?? 40,
    k_fertilizer: params.kFertilizer ?? 40,
    farm_id: params.farmId ?? DEMO_FARM_ID,
    iot_moisture: params.iotMoisture,
  });
  return response.data;
}

export async function getScanHistory(farmId: string = DEMO_FARM_ID) {
  const response = await api.get(`/v1/disease/history/${farmId}`);
  return response.data;
}

export async function getWeather(lat: number, lon: number) {
  const response = await api.get('/v1/weather/current', { params: { lat, lon } });
  return response.data;
}

export async function getIoTReadings(farmId: string = DEMO_FARM_ID) {
  const response = await api.get(`/v1/iot/latest/${farmId}`);
  return response.data;
}

export default api;
