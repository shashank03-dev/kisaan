import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, ActivityIndicator, RefreshControl,
} from 'react-native';
import { getScanHistory } from '../services/api';
import { speakText } from '../services/tts';
import { useStore } from '../store';
import { getSeverityColor } from '../services/diseaseML';

export default function HistoryScreen() {
  const { farm } = useStore();
  const [scans, setScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await getScanHistory(farm.farmId);
      setScans(data.scans ?? []);
    } catch {
      // Use local store as fallback
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const renderItem = ({ item }: { item: any }) => {
    const isHealthy = item.is_healthy;
    const disease = item.disease ?? 'Unknown';
    const confidence = item.confidence ?? 0;
    const severity = item.severity ?? '';
    const severityColor = isHealthy ? '#22C55E' : getSeverityColor(severity);
    const date = item.scanned_at ? new Date(item.scanned_at).toLocaleDateString('en-IN') : '';

    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.thumbnail} />
          ) : (
            <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
              <Text style={styles.thumbnailIcon}>{isHealthy ? '🌿' : '🍂'}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.diseaseName}>{isHealthy ? 'Healthy' : disease}</Text>
          {!isHealthy && severity && (
            <View style={[styles.badge, { backgroundColor: severityColor }]}>
              <Text style={styles.badgeText}>{severity}</Text>
            </View>
          )}
          <Text style={styles.confidence}>{(confidence * 100).toFixed(0)}% confidence</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
        <View style={styles.cardActions}>
          {item.voice_audio_url || item.voice_summary ? (
            <TouchableOpacity
              style={styles.listenBtn}
              onPress={() => speakText(item.voice_summary ?? disease)}
            >
              <Text style={styles.listenBtnText}>🔊</Text>
            </TouchableOpacity>
          ) : null}
          {item.urgency && item.urgency !== 'Monitor' && (
            <Text style={[styles.urgency, item.urgency === 'Immediate' && styles.urgencyRed]}>
              {item.urgency}
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading scan history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scan History</Text>
      <Text style={styles.subtitle}>{scans.length} scans from {farm.farmerName}&apos;s farm</Text>
      <FlatList
        data={scans}
        keyExtractor={(item) => item.scan_id ?? item.id ?? String(Math.random())}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
        }
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📷</Text>
            <Text style={styles.emptyText}>No scans yet</Text>
            <Text style={styles.emptySubtext}>Go to the Camera tab to scan your crops</Text>
          </View>
        )}
        contentContainerStyle={scans.length === 0 ? styles.emptyContainer : styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#6B7280', fontSize: 15 },
  title: { fontSize: 22, fontWeight: '700', color: '#1F2937', paddingHorizontal: 16, paddingTop: 16 },
  subtitle: { fontSize: 13, color: '#6B7280', paddingHorizontal: 16, marginBottom: 8 },
  list: { padding: 12 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#374151', marginBottom: 6 },
  emptySubtext: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', paddingHorizontal: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 10,
    flexDirection: 'row', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardLeft: { marginRight: 12 },
  thumbnail: { width: 60, height: 60, borderRadius: 10 },
  thumbnailPlaceholder: { backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  thumbnailIcon: { fontSize: 24 },
  cardContent: { flex: 1 },
  diseaseName: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginBottom: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  confidence: { fontSize: 12, color: '#6B7280' },
  date: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  cardActions: { justifyContent: 'space-between', alignItems: 'flex-end' },
  listenBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center' },
  listenBtnText: { fontSize: 16 },
  urgency: { fontSize: 11, color: '#F59E0B', fontWeight: '700', marginTop: 8 },
  urgencyRed: { color: '#EF4444' },
});
