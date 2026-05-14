import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { predictYield } from '../services/api';
import { speakYieldResult, stopCurrentAudio } from '../services/tts';
import { useStore } from '../store';
import YieldResultCard from '../components/YieldResultCard';

const CROPS = ['Wheat', 'Rice', 'Tomato', 'Maize', 'Cotton', 'Soybean', 'Groundnut', 'Onion', 'Potato'];
const VARIETIES: Record<string, string[]> = {
  Wheat: ['HD-2967', 'PK-8875', 'Lok-1', 'GW-496'],
  Rice: ['IR-64', 'Pusa Basmati 1121', 'Swarna', 'MTU 7029'],
  Tomato: ['NS-585', 'Pusa Ruby', 'Arka Vikas'],
  Maize: ['HQPM-1', 'Vivek Hybrid 9', 'NK-6240'],
  Cotton: ['BT Cotton', 'DCH-32', 'JKCH-1947'],
  Soybean: ['JS-335', 'NRC-37'],
  Groundnut: ['TAG-24', 'GG-20'],
  Onion: ['Agrifound Dark Red', 'Bhima Kiran'],
  Potato: ['Kufri Jyoti', 'Kufri Bahar', 'Kufri Pukhraj'],
};
const IRRIGATIONS = ['rainfed', 'flood', 'sprinkler', 'drip'];

export default function YieldScreen() {
  const { farm, latestYield, setLatestYield, addYieldPrediction, sensorData } = useStore();

  const [crop, setCrop] = useState(farm.cropType);
  const [variety, setVariety] = useState(farm.variety);
  const [areaAcres, setAreaAcres] = useState(String(farm.areaAcres));
  const [irrigation, setIrrigation] = useState(farm.irrigation);
  const [plantingDate, setPlantingDate] = useState(farm.plantingDate);
  const [nFert, setNFert] = useState('80');
  const [pFert, setPFert] = useState('40');
  const [kFert, setKFert] = useState('40');

  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [result, setResult] = useState(latestYield);

  const handlePredict = useCallback(async () => {
    if (!crop || !variety || !areaAcres || !plantingDate) {
      Alert.alert('Missing Info', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const prediction = await predictYield({
        crop,
        variety,
        plantingDate,
        areaAcres: parseFloat(areaAcres),
        lat: farm.lat,
        lon: farm.lon,
        irrigation,
        nFertilizer: parseFloat(nFert),
        pFertilizer: parseFloat(pFert),
        kFertilizer: parseFloat(kFert),
        farmId: farm.farmId,
        iotMoisture: sensorData['moisture']?.value,
      });

      setResult(prediction);
      setLatestYield(prediction);
      addYieldPrediction(prediction);

      setIsSpeaking(true);
      await speakYieldResult(prediction);
      setIsSpeaking(false);
    } catch (err: any) {
      Alert.alert('Prediction Failed', err.message ?? 'Could not connect to server');
    } finally {
      setLoading(false);
    }
  }, [crop, variety, areaAcres, plantingDate, irrigation, nFert, pFert, kFert, farm, sensorData]);

  if (result) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <YieldResultCard
          result={result}
          isSpeaking={isSpeaking}
          onSpeak={async () => {
            setIsSpeaking(true);
            await speakYieldResult(result);
            setIsSpeaking(false);
          }}
          onStop={() => { stopCurrentAudio(); setIsSpeaking(false); }}
          onReset={() => { setResult(null); setLatestYield(null); }}
        />
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Yield Prediction</Text>
        <Text style={styles.subtitle}>
          Enter your farm details. We'll fetch weather & soil data automatically.
        </Text>

        {/* Location display */}
        <View style={styles.locationCard}>
          <Text style={styles.locationLabel}>GPS Location (auto)</Text>
          <Text style={styles.locationValue}>
            {farm.lat.toFixed(4)}°N, {farm.lon.toFixed(4)}°E
          </Text>
        </View>

        {/* Crop Selector */}
        <Label text="Crop Type *" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {CROPS.map(c => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, crop === c && styles.chipSelected]}
              onPress={() => { setCrop(c); setVariety(VARIETIES[c]?.[0] ?? ''); }}
            >
              <Text style={[styles.chipText, crop === c && styles.chipTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Variety Selector */}
        {VARIETIES[crop] && (
          <>
            <Label text="Variety *" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {VARIETIES[crop].map(v => (
                <TouchableOpacity
                  key={v}
                  style={[styles.chip, variety === v && styles.chipSelected]}
                  onPress={() => setVariety(v)}
                >
                  <Text style={[styles.chipText, variety === v && styles.chipTextSelected]}>{v}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* Area */}
        <Label text="Farm Area (acres) *" />
        <TextInput
          style={styles.input}
          value={areaAcres}
          onChangeText={setAreaAcres}
          keyboardType="decimal-pad"
          placeholder="e.g. 2.5"
        />

        {/* Planting Date */}
        <Label text="Planting Date (YYYY-MM-DD) *" />
        <TextInput
          style={styles.input}
          value={plantingDate}
          onChangeText={setPlantingDate}
          placeholder="e.g. 2026-01-15"
        />

        {/* Irrigation */}
        <Label text="Irrigation Type" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {IRRIGATIONS.map(irr => (
            <TouchableOpacity
              key={irr}
              style={[styles.chip, irrigation === irr && styles.chipSelected]}
              onPress={() => setIrrigation(irr)}
            >
              <Text style={[styles.chipText, irrigation === irr && styles.chipTextSelected]}>
                {irr.charAt(0).toUpperCase() + irr.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Fertilizer */}
        <Text style={styles.sectionHeader}>Fertilizer (kg/acre)</Text>
        <View style={styles.fertRow}>
          <View style={styles.fertItem}>
            <Text style={styles.fertLabel}>Nitrogen (N)</Text>
            <TextInput style={styles.fertInput} value={nFert} onChangeText={setNFert} keyboardType="numeric" />
          </View>
          <View style={styles.fertItem}>
            <Text style={styles.fertLabel}>Phosphorus (P)</Text>
            <TextInput style={styles.fertInput} value={pFert} onChangeText={setPFert} keyboardType="numeric" />
          </View>
          <View style={styles.fertItem}>
            <Text style={styles.fertLabel}>Potassium (K)</Text>
            <TextInput style={styles.fertInput} value={kFert} onChangeText={setKFert} keyboardType="numeric" />
          </View>
        </View>

        {/* IoT Sensor Status */}
        {sensorData['moisture'] && (
          <View style={styles.sensorCard}>
            <Text style={styles.sensorTitle}>IoT Sensors Connected</Text>
            <Text style={styles.sensorValue}>
              Soil Moisture: {sensorData['moisture']?.value?.toFixed(1)}%
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.predictButton, loading && styles.predictButtonDisabled]}
          onPress={handlePredict}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.predictButtonText}>🌾 Predict My Yield</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 6 }}>{text}</Text>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280', marginBottom: 16, lineHeight: 20 },
  locationCard: {
    backgroundColor: '#EFF6FF', borderRadius: 12, padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: '#BFDBFE',
  },
  locationLabel: { fontSize: 12, color: '#3B82F6', fontWeight: '600' },
  locationValue: { fontSize: 14, color: '#1E40AF', fontWeight: '500', marginTop: 2 },
  chipRow: { flexDirection: 'row', marginBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff',
    borderRadius: 20, marginRight: 8, borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  chipSelected: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  chipText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  chipTextSelected: { color: '#fff' },
  input: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 15,
    borderWidth: 1, borderColor: '#E5E7EB', color: '#1F2937',
  },
  sectionHeader: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 8 },
  fertRow: { flexDirection: 'row', gap: 8 },
  fertItem: { flex: 1 },
  fertLabel: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  fertInput: {
    backgroundColor: '#fff', borderRadius: 8, padding: 10,
    borderWidth: 1, borderColor: '#E5E7EB', fontSize: 14, textAlign: 'center',
  },
  sensorCard: {
    backgroundColor: '#ECFDF5', borderRadius: 12, padding: 12, marginTop: 16,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  sensorTitle: { fontSize: 13, fontWeight: '600', color: '#065F46' },
  sensorValue: { fontSize: 14, color: '#047857', marginTop: 4 },
  predictButton: {
    backgroundColor: '#4CAF50', padding: 16, borderRadius: 14,
    alignItems: 'center', marginTop: 24, elevation: 3,
  },
  predictButtonDisabled: { opacity: 0.6 },
  predictButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
