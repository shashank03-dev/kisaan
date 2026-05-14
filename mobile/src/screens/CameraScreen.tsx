import React, { useCallback, useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
  Linking, ActivityIndicator, Animated, Vibration,
} from 'react-native';
import {
  Camera, useCameraDevice, useCameraPermission, useFrameProcessor,
  runAtTargetFps,
} from 'react-native-vision-camera';
import { useSharedValue } from 'react-native-reanimated';
import { useDiseaseTFLite, runLocalInference, shouldTriggerCloudAnalysis, getSeverityColor } from '../services/diseaseML';
import { analyzeDiseaseImage, isOnline } from '../services/api';
import { speakDiseaseResult, stopCurrentAudio } from '../services/tts';
import { useStore } from '../store';
import DiseaseCard from '../components/DiseaseCard';

const KCC_HELPLINE = '18001801551';

export default function CameraScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const { model } = useDiseaseTFLite();
  const camera = useRef<Camera>(null);

  const {
    farm, isScanning, setIsScanning, localConfidence, setLocalConfidence,
    localDisease, setLocalDisease, setLatestScan, addScan, isOnline: online,
  } = useStore();

  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [offlineBanner, setOfflineBanner] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const triggerLock = useRef(false);

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission, requestPermission]);

  useEffect(() => {
    isOnline().then(online => setOfflineBanner(!online));
  }, []);

  useEffect(() => {
    if (isAnalyzing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isAnalyzing, pulseAnim]);

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    runAtTargetFps(2, () => {
      'worklet';
      if (!model || triggerLock.current) return;
      const prediction = runLocalInference(model, frame);
      if (!prediction) return;

      // Update UI state (passed to JS thread)
      const confidence = prediction.confidence;
      const disease = prediction.disease;

      if (shouldTriggerCloudAnalysis(prediction) && !triggerLock.current) {
        triggerLock.current = true;
        // Capture frame as photo and trigger cloud analysis
        camera.current?.takePhoto({ flash: 'off', qualityPrioritization: 'speed' })
          .then(photo => triggerCloudAnalysis(photo.path, disease, confidence))
          .catch(() => { triggerLock.current = false; });
      }
    });
  }, [model]);

  const triggerCloudAnalysis = useCallback(async (
    imagePath: string, localDiseaseStr: string, confidence: number
  ) => {
    setLocalDisease(localDiseaseStr);
    setLocalConfidence(confidence);
    setIsAnalyzing(true);
    Vibration.vibrate(100);

    try {
      const online = await isOnline();
      if (!online) {
        setOfflineBanner(true);
        setAnalysisResult({
          cloud_analysis: {
            disease: localDiseaseStr,
            healthy: localDiseaseStr === 'Healthy',
            severity: 'Early',
            confidence,
            cause: 'Local model detection (offline mode)',
            treatments: ['Connect to internet for detailed analysis'],
            urgency: 'Monitor',
            voice_summary: `Offline mode: detected ${localDiseaseStr} with ${(confidence * 100).toFixed(0)}% confidence.`,
            source: 'local',
          },
          voice_audio_url: '',
        });
        setIsAnalyzing(false);
        triggerLock.current = false;
        return;
      }

      const result = await analyzeDiseaseImage({
        imageUri: `file://${imagePath}`,
        cropType: farm.cropType,
        lat: farm.lat,
        lon: farm.lon,
        season: getCurrentSeason(),
        localDisease: localDiseaseStr,
        localConfidence: confidence,
        farmId: farm.farmId,
      });

      setAnalysisResult(result);
      setLatestScan(result);
      addScan(result);

      setIsSpeaking(true);
      await speakDiseaseResult(result);
      setIsSpeaking(false);
    } catch (err) {
      console.error('Cloud analysis failed:', err);
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
      // Allow new trigger after 5 seconds
      setTimeout(() => { triggerLock.current = false; }, 5000);
    }
  }, [farm, addScan, setLatestScan, setLocalConfidence, setLocalDisease]);

  const handleRescan = useCallback(() => {
    setAnalysisResult(null);
    stopCurrentAudio();
    setIsSpeaking(false);
    triggerLock.current = false;
  }, []);

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>Camera permission is required to scan crops</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>No camera found on this device</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!analysisResult}
        frameProcessor={frameProcessor}
        photo
        enableZoomGesture
      />

      {/* Offline Banner */}
      {offlineBanner && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineBannerText}>
            Offline mode — basic detection active
          </Text>
        </View>
      )}

      {/* Analysis Ring */}
      {isAnalyzing && (
        <View style={styles.analysisCenterOverlay}>
          <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]} />
          <ActivityIndicator color="#4CAF50" size="large" />
          <Text style={styles.analyzingText}>Analyzing crop...</Text>
        </View>
      )}

      {/* Local detection confidence badge */}
      {localConfidence > 0.4 && !analysisResult && (
        <View style={styles.confidenceBadge}>
          <Text style={styles.confidenceText}>
            Detecting: {localDisease} ({(localConfidence * 100).toFixed(0)}%)
          </Text>
        </View>
      )}

      {/* Crop scanning guide box */}
      {!analysisResult && !isAnalyzing && (
        <View style={styles.scanGuide}>
          <View style={styles.scanBox} />
          <Text style={styles.scanGuideText}>Point at crop leaves</Text>
        </View>
      )}

      {/* Disease Result Card */}
      {analysisResult && (
        <View style={styles.resultOverlay}>
          <DiseaseCard
            result={analysisResult}
            isSpeaking={isSpeaking}
            onRescan={handleRescan}
            onSpeakMore={async () => {
              setIsSpeaking(true);
              await speakDiseaseResult(analysisResult);
              setIsSpeaking(false);
            }}
            onStopSpeaking={() => {
              stopCurrentAudio();
              setIsSpeaking(false);
            }}
          />
        </View>
      )}

      {/* KCC Helpline Button */}
      <TouchableOpacity
        style={styles.kccButton}
        onPress={() => Linking.openURL(`tel:${KCC_HELPLINE}`)}
      >
        <Text style={styles.kccText}>📞 KCC Helpline</Text>
      </TouchableOpacity>

      {/* Mute/Stop button */}
      {isSpeaking && (
        <TouchableOpacity style={styles.muteButton} onPress={() => {
          stopCurrentAudio();
          setIsSpeaking(false);
        }}>
          <Text style={styles.muteText}>🔇 Stop</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 10) return 'Kharif';
  if (month >= 11 || month <= 3) return 'Rabi';
  return 'Zaid';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  permissionText: { color: '#fff', fontSize: 18, textAlign: 'center', marginBottom: 20 },
  button: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  offlineBanner: {
    position: 'absolute', top: 0, left: 0, right: 0,
    backgroundColor: '#F59E0B', paddingVertical: 8, alignItems: 'center',
  },
  offlineBannerText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  analysisCenterOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center', alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute', width: 120, height: 120,
    borderRadius: 60, borderWidth: 3, borderColor: '#4CAF50', opacity: 0.7,
  },
  analyzingText: { color: '#fff', marginTop: 16, fontSize: 16, fontWeight: '600' },
  confidenceBadge: {
    position: 'absolute', top: 60, left: 16, right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)', padding: 8, borderRadius: 8, alignItems: 'center',
  },
  confidenceText: { color: '#FCD34D', fontSize: 14, fontWeight: '600' },
  scanGuide: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 80,
    justifyContent: 'center', alignItems: 'center',
  },
  scanBox: {
    width: 240, height: 240, borderWidth: 2, borderColor: '#4CAF50',
    borderRadius: 16, borderStyle: 'dashed',
  },
  scanGuideText: { color: '#fff', marginTop: 12, fontSize: 15, opacity: 0.8 },
  resultOverlay: {
    position: 'absolute', bottom: 80, left: 0, right: 0, maxHeight: '65%',
  },
  kccButton: {
    position: 'absolute', bottom: 16, right: 16,
    backgroundColor: '#EF4444', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6,
  },
  kccText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  muteButton: {
    position: 'absolute', bottom: 16, left: 16,
    backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 24,
  },
  muteText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
