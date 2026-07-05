import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeviceListItem } from '../../../src/presentation/components/DeviceInfoCard';
import { RemoteCaptureNotice } from '../../../src/presentation/components/RemoteCaptureNotice';
import { GetAllDevicesUseCase } from '../../../src/domain/usecases/DeviceUseCases';
import { GetDeviceLogCountsUseCase } from '../../../src/domain/usecases/KeystrokeUseCases';
import { useLiveKeyboardSync } from '../../../src/presentation/hooks/useLiveKeyboardSync';
import { keyboardSyncService } from '../../../src/infrastructure/native/KeyboardSyncService';
import { COLORS } from '../../../src/shared/constants';
import { DeviceInfo } from '../../../src/shared/types';

export default function DashboardScreen() {
  const router = useRouter();
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [logCounts, setLogCounts] = useState<Record<string, number>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [pendingLogs, setPendingLogs] = useState(0);
  const [lastSyncedCount, setLastSyncedCount] = useState(0);

  const loadData = useCallback(async () => {
    const syncResult = await keyboardSyncService.syncWithDetails();
    setLastSyncedCount(syncResult.syncedCount);

    const status = await keyboardSyncService.getStatus();
    setPendingLogs(status.pendingLogCount);

    const devicesUseCase = new GetAllDevicesUseCase();
    const countsUseCase = new GetDeviceLogCountsUseCase();
    const [deviceData, counts] = await Promise.all([
      devicesUseCase.execute(),
      countsUseCase.execute(),
    ]);
    setDevices(deviceData);
    setLogCounts(counts);
  }, []);

  useLiveKeyboardSync(loadData);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const totalLogs = Object.values(logCounts).reduce((sum, n) => sum + n, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.apple.primary} />}
      >
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Tek admin — cihaz seçerek klavye loglarını görüntüle</Text>

        <RemoteCaptureNotice variant="keyboard" />

        {pendingLogs > 0 && (
          <View style={styles.syncBanner}>
            <Ionicons name="cloud-upload-outline" size={18} color={COLORS.apple.warning} />
            <Text style={styles.syncBannerText}>{pendingLogs} tuş vuruşu senkron bekliyor</Text>
          </View>
        )}

        {lastSyncedCount > 0 && (
          <View style={styles.syncOkBanner}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.apple.success} />
            <Text style={styles.syncOkText}>{lastSyncedCount} yeni tuş vuruşu senkronlandı</Text>
          </View>
        )}

        <View style={styles.statsRow}>
          <StatCard icon="phone-portrait-outline" label="Cihazlar" value={String(devices.length)} />
          <StatCard icon="document-text-outline" label="Toplam Mesaj" value={String(totalLogs)} />
        </View>

        <Text style={styles.sectionTitle}>Cihazlar</Text>
        <Text style={styles.sectionHint}>Bir cihaza dokunarak klavye loglarını görüntüle</Text>

        {devices.map((device) => (
          <DeviceListItem
            key={device.id}
            device={device}
            logCount={logCounts[device.id] ?? 0}
            onPress={() => router.push(`/(admin)/device/${device.id}`)}
          />
        ))}

        {devices.length === 0 && (
          <View style={styles.noDevices}>
            <Ionicons name="phone-portrait-outline" size={40} color={COLORS.apple.secondary} />
            <Text style={styles.noDevicesText}>Henüz cihaz kaydı yok</Text>
            <Text style={styles.noDevicesHint}>Uygulama açıldığında bu cihaz otomatik kaydedilir</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={22} color={COLORS.apple.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.apple.background,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.apple.text,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.apple.secondary,
    marginTop: 4,
    marginBottom: 20,
  },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF3E0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  syncBannerText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.apple.warning,
    fontWeight: '600',
  },
  syncOkBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F8EE',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  syncOkText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.apple.success,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.apple.card,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.apple.text,
    marginTop: 6,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.apple.secondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.apple.text,
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 14,
    color: COLORS.apple.secondary,
    marginBottom: 12,
  },
  noDevices: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: COLORS.apple.card,
    borderRadius: 12,
    marginBottom: 12,
  },
  noDevicesText: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.apple.text,
  },
  noDevicesHint: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.apple.secondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
