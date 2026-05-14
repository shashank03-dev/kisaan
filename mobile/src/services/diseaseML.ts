/**
 * TFLite on-device disease detection wrapper.
 * Uses react-native-fast-tflite for CPU inference on bundled MobileNetV3-Large INT8 model.
 */
import { useTensorflowModel } from 'react-native-fast-tflite';
import type { Frame } from 'react-native-vision-camera';

export const DISEASE_LABELS = [
  'Tomato__Late_Blight',
  'Tomato__Early_Blight',
  'Tomato__Leaf_Mold',
  'Tomato__Healthy',
  'Wheat__Yellow_Rust',
  'Wheat__Powdery_Mildew',
  'Wheat__Healthy',
  'Rice__Blast',
  'Rice__Brown_Spot',
  'Rice__Healthy',
  'Cotton__Bacterial_Blight',
  'Cotton__Healthy',
  'Maize__Gray_Leaf_Spot',
  'Maize__Northern_Leaf_Blight',
  'Maize__Healthy',
];

export interface LocalPrediction {
  disease: string;
  confidence: number;
  isHealthy: boolean;
  cropType: string;
  labelIndex: number;
}

// Hook to load the model (call once in camera screen)
export function useDiseaseTFLite() {
  return useTensorflowModel(require('../../assets/models/disease_model.tflite'));
}

export function runLocalInference(
  model: ReturnType<typeof useTensorflowModel>['model'],
  frame: Frame,
): LocalPrediction | null {
  if (!model) return null;

  try {
    // Preprocess: resize to 224x224, normalize to [0,1]
    const outputs = model.runSync([frame]);
    const scores = outputs[0] as Float32Array;

    let maxIdx = 0;
    let maxScore = scores[0];
    for (let i = 1; i < scores.length; i++) {
      if (scores[i] > maxScore) {
        maxScore = scores[i];
        maxIdx = i;
      }
    }

    const label = DISEASE_LABELS[maxIdx] ?? 'Unknown';
    const [crop, diseaseRaw] = label.split('__');
    const disease = diseaseRaw?.replace(/_/g, ' ') ?? 'Unknown';
    const isHealthy = disease.toLowerCase() === 'healthy';

    return {
      disease: isHealthy ? 'Healthy' : disease,
      confidence: maxScore,
      isHealthy,
      cropType: crop ?? 'Unknown',
      labelIndex: maxIdx,
    };
  } catch (e) {
    return null;
  }
}

export function shouldTriggerCloudAnalysis(prediction: LocalPrediction | null): boolean {
  if (!prediction) return false;
  return prediction.confidence >= 0.70;
}

export function formatDiseaseLabel(label: string): string {
  return label
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'Early': return '#FCD34D';
    case 'Moderate': return '#F97316';
    case 'Severe': return '#EF4444';
    case 'Critical': return '#7F1D1D';
    default: return '#22C55E';
  }
}
