import { create } from 'zustand';
import type { DiseaseAnalysisResult, YieldPredictionResult } from '../services/api';

interface FarmProfile {
  farmId: string;
  farmerName: string;
  cropType: string;
  variety: string;
  lat: number;
  lon: number;
  areaAcres: number;
  irrigation: string;
  plantingDate: string;
  language: 'en-IN' | 'hi-IN' | 'kn-IN';
}

interface AppState {
  // Farm profile
  farm: FarmProfile;
  setFarm: (farm: Partial<FarmProfile>) => void;

  // Disease scans
  scanHistory: DiseaseAnalysisResult[];
  addScan: (scan: DiseaseAnalysisResult) => void;
  latestScan: DiseaseAnalysisResult | null;
  setLatestScan: (scan: DiseaseAnalysisResult | null) => void;

  // Yield predictions
  yieldHistory: YieldPredictionResult[];
  addYieldPrediction: (pred: YieldPredictionResult) => void;
  latestYield: YieldPredictionResult | null;
  setLatestYield: (pred: YieldPredictionResult | null) => void;

  // Camera state
  isScanning: boolean;
  setIsScanning: (v: boolean) => void;
  localConfidence: number;
  setLocalConfidence: (v: number) => void;
  localDisease: string;
  setLocalDisease: (v: string) => void;

  // Network state
  isOnline: boolean;
  setIsOnline: (v: boolean) => void;

  // IoT sensor data
  sensorData: Record<string, { value: number; unit: string }>;
  setSensorData: (data: Record<string, { value: number; unit: string }>) => void;
}

export const useStore = create<AppState>((set) => ({
  farm: {
    farmId: '00000000-0000-0000-0000-000000000001',
    farmerName: 'Demo Farmer',
    cropType: 'Wheat',
    variety: 'HD-2967',
    lat: 12.9716,
    lon: 77.5946,
    areaAcres: 2.0,
    irrigation: 'drip',
    plantingDate: '2026-01-15',
    language: 'en-IN',
  },
  setFarm: (farm) => set((state) => ({ farm: { ...state.farm, ...farm } })),

  scanHistory: [],
  addScan: (scan) => set((state) => ({
    scanHistory: [scan, ...state.scanHistory].slice(0, 50),
  })),
  latestScan: null,
  setLatestScan: (scan) => set({ latestScan: scan }),

  yieldHistory: [],
  addYieldPrediction: (pred) => set((state) => ({
    yieldHistory: [pred, ...state.yieldHistory].slice(0, 20),
  })),
  latestYield: null,
  setLatestYield: (pred) => set({ latestYield: pred }),

  isScanning: false,
  setIsScanning: (v) => set({ isScanning: v }),
  localConfidence: 0,
  setLocalConfidence: (v) => set({ localConfidence: v }),
  localDisease: '',
  setLocalDisease: (v) => set({ localDisease: v }),

  isOnline: true,
  setIsOnline: (v) => set({ isOnline: v }),

  sensorData: {},
  setSensorData: (data) => set({ sensorData: data }),
}));
