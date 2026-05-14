import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { getSeverityColor } from '../services/diseaseML';

interface DiseaseCardProps {
  result: any;
  isSpeaking: boolean;
  onRescan: () => void;
  onSpeakMore: () => void;
  onStopSpeaking: () => void;
}

export default function DiseaseCard({
  result, isSpeaking, onRescan, onSpeakMore, onStopSpeaking,
}: DiseaseCardProps) {
  const cloud = result?.cloud_analysis ?? result;
  const isHealthy = cloud?.healthy ?? false;
  const severity = cloud?.severity ?? 'Unknown';
  const disease = cloud?.disease ?? 'Unknown';
  const confidence = cloud?.confidence ?? 0;
  const cause = cloud?.cause ?? '';
  const treatments = cloud?.treatments ?? [];
  const urgency = cloud?.urgency ?? '';
  const affectedArea = result?.affected_area_estimate ?? '';

  const severityColor = isHealthy ? '#22C55E' : getSeverityColor(severity);

  return (
    <View style={[styles.card, isHealthy ? styles.healthyCard : styles.diseaseCard]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.diseaseTitle}>{isHealthy ? '✅ Healthy Plant' : disease}</Text>
          {!isHealthy && (
            <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
              <Text style={styles.severityText}>{severity}</Text>
            </View>
          )}
        </View>
        <View style={styles.confidenceContainer}>
          <Text style={styles.confidenceLabel}>Confidence</Text>
          <Text style={styles.confidenceValue}>{(confidence * 100).toFixed(0)}%</Text>
        </View>
      </View>

      {/* Affected area */}
      {affectedArea && !isHealthy && (
        <Text style={styles.affectedArea}>Affected: {affectedArea}</Text>
      )}

      {/* Cause */}
      {cause && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Cause</Text>
          <Text style={styles.causeText}>{cause}</Text>
        </View>
      )}

      {/* Urgency Banner */}
      {!isHealthy && urgency && (
        <View style={[styles.urgencyBanner, urgency === 'Immediate' ? styles.urgentRed : styles.urgentYellow]}>
          <Text style={styles.urgencyText}>⚡ Action: {urgency}</Text>
        </View>
      )}

      {/* Treatments */}
      {treatments.length > 0 && !isHealthy && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Treatment Steps</Text>
          {treatments.map((t: string, i: number) => (
            <View key={i} style={styles.treatmentRow}>
              <View style={styles.treatmentDot} />
              <Text style={styles.treatmentText}>{t}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Voice waveform animation */}
      {isSpeaking && (
        <View style={styles.waveform}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Animated.View key={i} style={[styles.waveBar, { height: 8 + (i % 3) * 8 }]} />
          ))}
          <Text style={styles.speakingText}>Playing voice response...</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        {!isSpeaking ? (
          <TouchableOpacity style={styles.listenButton} onPress={onSpeakMore}>
            <Text style={styles.listenButtonText}>🔊 Listen Again</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopButton} onPress={onStopSpeaking}>
            <Text style={styles.stopButtonText}>⏹ Stop</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.rescanButton} onPress={onRescan}>
          <Text style={styles.rescanButtonText}>📷 Scan Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 12, borderRadius: 20, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, elevation: 8,
  },
  healthyCard: { backgroundColor: '#F0FDF4', borderWidth: 2, borderColor: '#22C55E' },
  diseaseCard: { backgroundColor: '#FFFBEB', borderWidth: 2, borderColor: '#F97316' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  headerLeft: { flex: 1 },
  diseaseTitle: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  severityBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12, marginTop: 4,
  },
  severityText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  confidenceContainer: { alignItems: 'flex-end' },
  confidenceLabel: { fontSize: 11, color: '#6B7280' },
  confidenceValue: { fontSize: 22, fontWeight: '700', color: '#1F2937' },
  affectedArea: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  section: { marginTop: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#6B7280', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  causeText: { fontSize: 14, color: '#374151', lineHeight: 20 },
  urgencyBanner: { padding: 10, borderRadius: 10, marginTop: 10 },
  urgentRed: { backgroundColor: '#FEE2E2' },
  urgentYellow: { backgroundColor: '#FEF9C3' },
  urgencyText: { fontSize: 14, fontWeight: '700', color: '#991B1B' },
  treatmentRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  treatmentDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CAF50', marginTop: 5, marginRight: 8 },
  treatmentText: { flex: 1, fontSize: 14, color: '#374151', lineHeight: 20 },
  waveform: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 4 },
  waveBar: { width: 4, backgroundColor: '#4CAF50', borderRadius: 2 },
  speakingText: { marginLeft: 8, fontSize: 13, color: '#4CAF50', fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  listenButton: {
    flex: 1, backgroundColor: '#4CAF50', padding: 12, borderRadius: 12, alignItems: 'center',
  },
  listenButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  stopButton: {
    flex: 1, backgroundColor: '#EF4444', padding: 12, borderRadius: 12, alignItems: 'center',
  },
  stopButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  rescanButton: {
    flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 12,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#D1D5DB',
  },
  rescanButtonText: { color: '#374151', fontWeight: '700', fontSize: 14 },
});
