import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import type { YieldPredictionResult } from '../services/api';

interface Props {
  result: YieldPredictionResult;
  isSpeaking: boolean;
  onSpeak: () => void;
  onStop: () => void;
  onReset: () => void;
}

export default function YieldResultCard({ result, isSpeaking, onSpeak, onStop, onReset }: Props) {
  const pred = result.prediction;
  const factors = result.factors;
  const recs = result.weekly_recommendations ?? [];
  const harvest = result.harvest_window;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>{result.crop} — {result.variety}</Text>
        <Text style={styles.heroYield}>{pred.yield_tons_per_acre.toFixed(1)}</Text>
        <Text style={styles.heroUnit}>tons / acre</Text>
        <Text style={styles.heroTotal}>
          Total: {pred.total_expected_tons.toFixed(1)} tons
        </Text>
        <View style={styles.ciRow}>
          <Text style={styles.ciText}>
            {pred.confidence_interval[0].toFixed(1)} – {pred.confidence_interval[1].toFixed(1)} tons/acre
          </Text>
          <View style={[styles.confBadge,
            pred.confidence_level === 'High' ? styles.confHigh : styles.confMed]}>
            <Text style={styles.confBadgeText}>{pred.confidence_level} Confidence</Text>
          </View>
        </View>
      </View>

      {/* Harvest Window */}
      {harvest && (
        <View style={styles.harvestCard}>
          <Text style={styles.sectionLabel}>Harvest Window</Text>
          <Text style={styles.harvestDates}>{harvest.start} → {harvest.end}</Text>
          <Text style={styles.harvestDays}>{harvest.days_remaining} days remaining</Text>
        </View>
      )}

      {/* Voice */}
      <View style={styles.voiceCard}>
        {isSpeaking ? (
          <TouchableOpacity style={styles.stopBtn} onPress={onStop}>
            <Text style={styles.btnText}>⏹ Stop Voice</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.voiceBtn} onPress={onSpeak}>
            <Text style={styles.btnText}>🔊 Listen to Summary</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Factors */}
      <Text style={styles.sectionLabel}>What's Affecting Your Yield</Text>
      {factors.positive.map((f, i) => (
        <View key={i} style={styles.factorRow}>
          <Text style={styles.factorIconPos}>↑</Text>
          <Text style={styles.factorText}>{f.factor}</Text>
          <Text style={styles.factorImpactPos}>{f.impact}</Text>
        </View>
      ))}
      {factors.negative.map((f, i) => (
        <View key={i} style={styles.factorRow}>
          <Text style={styles.factorIconNeg}>↓</Text>
          <Text style={styles.factorText}>{f.factor}</Text>
          <Text style={styles.factorImpactNeg}>{f.impact}</Text>
        </View>
      ))}

      {/* Weekly Recs */}
      {recs.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Weekly Actions</Text>
          {recs.map((r, i) => (
            <View key={i} style={[styles.recCard,
              r.priority === 'High' ? styles.recHigh : styles.recNormal]}>
              <Text style={styles.recWeek}>Week {r.week}</Text>
              <Text style={styles.recAction}>{r.action}</Text>
            </View>
          ))}
        </>
      )}

      {/* Data Sources */}
      <View style={styles.sourceCard}>
        <Text style={styles.sourceLabel}>Data Sources Used</Text>
        <Text style={styles.sourceText}>
          Weather: {result.weather_used?.source ?? 'OpenWeatherMap'} •
          Temp: {result.weather_used?.temperature?.toFixed(1)}°C •
          Rain(14d): {result.weather_used?.rainfall_14d?.toFixed(1)}mm
        </Text>
        <Text style={styles.sourceText}>
          Soil: {result.soil_used?.source ?? 'SoilGrids'} •
          pH: {result.soil_used?.ph?.toFixed(1)} •
          OC: {result.soil_used?.organic_carbon?.toFixed(1)} g/kg •
          Texture: {result.soil_used?.texture}
        </Text>
        <Text style={styles.sourceText}>Model: {result.model_used ?? 'XGBoost'}</Text>
      </View>

      <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
        <Text style={styles.resetBtnText}>← New Prediction</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16, paddingBottom: 40 },
  heroCard: {
    backgroundColor: '#166534', borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16,
  },
  heroLabel: { color: '#A7F3D0', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  heroYield: { color: '#fff', fontSize: 64, fontWeight: '800', lineHeight: 72 },
  heroUnit: { color: '#6EE7B7', fontSize: 18, marginTop: 4 },
  heroTotal: { color: '#A7F3D0', fontSize: 16, marginTop: 8 },
  ciRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  ciText: { color: '#D1FAE5', fontSize: 13 },
  confBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  confHigh: { backgroundColor: '#065F46' },
  confMed: { backgroundColor: '#B45309' },
  confBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  harvestCard: { backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#BFDBFE' },
  harvestDates: { fontSize: 15, fontWeight: '600', color: '#1E40AF', marginTop: 4 },
  harvestDays: { fontSize: 13, color: '#3B82F6', marginTop: 2 },
  voiceCard: { marginBottom: 16 },
  voiceBtn: { backgroundColor: '#4CAF50', padding: 14, borderRadius: 14, alignItems: 'center' },
  stopBtn: { backgroundColor: '#EF4444', padding: 14, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  factorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, backgroundColor: '#fff', padding: 10, borderRadius: 10 },
  factorIconPos: { fontSize: 16, color: '#22C55E', width: 20, fontWeight: '700' },
  factorIconNeg: { fontSize: 16, color: '#EF4444', width: 20, fontWeight: '700' },
  factorText: { flex: 1, fontSize: 14, color: '#374151' },
  factorImpactPos: { fontSize: 13, color: '#22C55E', fontWeight: '700' },
  factorImpactNeg: { fontSize: 13, color: '#EF4444', fontWeight: '700' },
  recCard: { padding: 12, borderRadius: 12, marginBottom: 8, borderLeftWidth: 4 },
  recHigh: { backgroundColor: '#FEF2F2', borderLeftColor: '#EF4444' },
  recNormal: { backgroundColor: '#F9FAFB', borderLeftColor: '#6B7280' },
  recWeek: { fontSize: 12, fontWeight: '700', color: '#6B7280', marginBottom: 2 },
  recAction: { fontSize: 14, color: '#374151', lineHeight: 20 },
  sourceCard: { backgroundColor: '#F3F4F6', borderRadius: 12, padding: 12, marginTop: 16 },
  sourceLabel: { fontSize: 12, fontWeight: '700', color: '#6B7280', marginBottom: 6 },
  sourceText: { fontSize: 12, color: '#9CA3AF', marginBottom: 3 },
  resetBtn: { marginTop: 20, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#D1D5DB', alignItems: 'center' },
  resetBtnText: { color: '#374151', fontSize: 15, fontWeight: '600' },
});
