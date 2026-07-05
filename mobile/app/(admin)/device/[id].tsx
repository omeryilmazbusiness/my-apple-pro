import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DeviceInfoCard } from '../../../src/presentation/components/DeviceInfoCard';
import { LogTimeline } from '../../../src/presentation/components/LogTimeline';
import { AppleButton } from '../../../src/presentation/components/AppleButton';
import { AudioRecordingPanel } from '../../../src/presentation/components/AudioRecordingPanel';
import { DeviceLogsActions } from '../../../src/presentation/components/DeviceLogsActions';
import { ScreenshotPanel } from '../../../src/presentation/components/ScreenshotPanel';
import { FetchDeviceLocationUseCase, GetDeviceByIdUseCase } from '../../../src/domain/usecases/DeviceUseCases';
import { GetDeviceLogsUseCase } from '../../../src/domain/usecases/KeystrokeUseCases';
import { useLiveKeyboardSync } from '../../../src/presentation/hooks/useLiveKeyboardSync';
import { openInGoogleMaps } from '../../../src/infrastructure/location/LocationService';
import { keyboardSyncService } from '../../../src/infrastructure/native/KeyboardSyncService';
import { COLORS } from '../../../src/shared/constants';
import { DayLogGroup, DeviceInfo } from '../../../src/shared/types';
import { RemoteCaptureNotice } from '../../../src/presentation/components/RemoteCaptureNotice';
import { hasValidCoordinates, getValidCoordinates } from '../../../src/shared/utils/coordinates';

export default function DeviceLogsScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const deviceId = Array.isArray(id) ? id[0] : id;
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  const [logs, setLogs] = useState<DayLogGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [lastSyncedCount, setLastSyncedCount] = useState(0);

  const loadData = useCallback(async () => {
    if (!deviceId) {
      setLoading(false);
      return;
    }

    try {
      const syncResult = await keyboardSyncService.syncWithDetails();
      setLastSyncedCount(syncResult.syncedCount);

      const deviceUseCase = new GetDeviceByIdUseCase();
      const logsUseCase = new GetDeviceLogsUseCase();
      const [deviceData, logData] = await Promise.all([
        deviceUseCase.execute(deviceId),
        logsUseCase.execute(deviceId),
      ]);
      setDevice(deviceData);
      setLogs(logData);
    } catch (error) {
      console.warn('[DeviceLogsScreen] load failed:', error);
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useLiveKeyboardSync(loadData);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleGetLocation = async () => {
    if (!deviceId) return;
    setLocating(true);
    try {
      const useCase = new FetchDeviceLocationUseCase();
      const updated = await useCase.execute(deviceId);
      setDevice(updated);
      Alert.alert('Konum Güncellendi', updated.address ?? 'Adres alınamadı');
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Konum alınamadı');
    } finally {
      setLocating(false);
    }
  };

  const handleOpenMaps = async () => {
    const coords = device ? getValidCoordinates(device.latitude, device.longitude) : null;
    if (!coords) {
      Alert.alert('Konum Yok', 'Önce güncel konumu alın.');
      return;
    }
    try {
      await openInGoogleMaps(coords.latitude, coords.longitude, device?.address ?? device?.deviceName);
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Google Haritalar açılamadı');
    }
  };

  const canOpenMaps = device ? hasValidCoordinates(device.latitude, device.longitude) : false;

  const totalLogs = logs.reduce((sum, d) => sum + d.totalCount, 0);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.apple.primary} />
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.loading}>
        <Ionicons name="alert-circle-outline" size={48} color={COLORS.apple.secondary} />
        <Text style={styles.errorText}>Cihaz bulunamadı</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.apple.primary} />}
    >
      {lastSyncedCount > 0 && (
        <View style={styles.syncOkBanner}>
          <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.apple.success} />
          <Text style={styles.syncOkText}>{lastSyncedCount} yeni mesaj senkronlandı</Text>
        </View>
      )}

      <RemoteCaptureNotice variant="keyboard" />

      <RemoteCaptureNotice />

      <DeviceInfoCard
        device={device}
        onOpenMaps={canOpenMaps ? handleOpenMaps : undefined}
      />

      <AppleButton
        title="Google Haritalar'da Göster"
        onPress={handleOpenMaps}
        disabled={!canOpenMaps}
        style={styles.mapsBtn}
      />

      <AppleButton
        title={locating ? 'Konum Alınıyor...' : 'Güncel Konumu Al'}
        onPress={handleGetLocation}
        disabled={locating}
        style={styles.locationBtn}
      />

      <AudioRecordingPanel deviceId={device.id} onRecordingsChanged={loadData} />

      <ScreenshotPanel deviceId={device.id} />

      <View style={styles.logHeader}>
        <Text style={styles.logTitle}>Klavye Mesajları</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{totalLogs}</Text>
        </View>
      </View>

      <DeviceLogsActions deviceId={device.id} logs={logs} onDeleted={loadData} />

      <LogTimeline groups={logs} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.apple.background,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.apple.background,
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.apple.secondary,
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
  locationBtn: {
    marginTop: 12,
    marginBottom: 4,
  },
  mapsBtn: {
    marginTop: 12,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    marginBottom: 12,
  },
  logTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.apple.text,
  },
  countBadge: {
    backgroundColor: COLORS.apple.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  countBadgeText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
