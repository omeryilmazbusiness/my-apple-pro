import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  DeleteDeviceScreenshotUseCase,
  GetDeviceScreenshotsUseCase,
  GetScreenshotStateUseCase,
  RequestDeviceScreenshotUseCase,
} from '../../domain/usecases/ScreenshotUseCases';
import { COLORS } from '../../shared/constants';
import { DeviceScreenshot, ScreenshotState } from '../../shared/types';
import { shareLocalFile } from '../../shared/utils/fileShare';
import { AppleButton } from './AppleButton';
import { AppleCard } from './AppleCard';

interface ScreenshotPanelProps {
  deviceId: string;
}

export function ScreenshotPanel({ deviceId }: ScreenshotPanelProps) {
  const [state, setState] = useState<ScreenshotState | null>(null);
  const [shots, setShots] = useState<DeviceScreenshot[]>([]);
  const [preview, setPreview] = useState<DeviceScreenshot | null>(null);
  const [requesting, setRequesting] = useState(false);

  const refresh = useCallback(async () => {
    const stateUseCase = new GetScreenshotStateUseCase();
    const listUseCase = new GetDeviceScreenshotsUseCase();
    const [nextState, list] = await Promise.all([
      Promise.resolve(stateUseCase.execute()),
      listUseCase.execute(deviceId),
    ]);
    setState(nextState?.deviceId === deviceId ? nextState : null);
    setShots(list);
  }, [deviceId]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 2000);
    return () => clearInterval(interval);
  }, [refresh]);

  const handleCapture = async () => {
    setRequesting(true);
    try {
      const useCase = new RequestDeviceScreenshotUseCase();
      useCase.execute(deviceId);
      Alert.alert(
        'Ekran Görüntüsü İstendi',
        'Komut gönderildi. Hedef cihazda uygulama kapalıysa klavye eklentisi uygulamayı arka planda uyandırır.'
      );
      await refresh();
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'İstek gönderilemedi');
    } finally {
      setRequesting(false);
    }
  };

  const handleDownload = async (shot: DeviceScreenshot) => {
    try {
      await shareLocalFile(shot.filePath, 'image/png');
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'İndirilemedi');
    }
  };

  const handleDelete = (shot: DeviceScreenshot) => {
    Alert.alert('Sil', 'Bu ekran görüntüsü silinsin mi?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          const useCase = new DeleteDeviceScreenshotUseCase();
          await useCase.execute(shot.id, shot.filePath);
          if (preview?.id === shot.id) setPreview(null);
          await refresh();
        },
      },
    ]);
  };

  const isPending = state?.status === 'pending' || state?.status === 'capturing';

  return (
    <AppleCard title="Ekran Görüntüsü">
      {isPending && (
        <View style={styles.pendingBanner}>
          <Ionicons name="camera-outline" size={18} color={COLORS.apple.warning} />
          <Text style={styles.pendingText}>Ekran görüntüsü alınıyor...</Text>
        </View>
      )}

      <AppleButton
        title={requesting ? 'İsteniyor...' : 'Anlık Ekran Görüntüsü Al'}
        onPress={handleCapture}
        disabled={requesting || isPending}
        style={styles.captureBtn}
      />

      {shots.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
          {shots.map((shot) => (
            <Pressable key={shot.id} style={styles.thumbWrap} onPress={() => setPreview(shot)}>
              <Image source={{ uri: shot.filePath }} style={styles.thumb} resizeMode="cover" />
              <View style={styles.thumbActions}>
                <Pressable onPress={() => handleDownload(shot)} hitSlop={8}>
                  <Ionicons name="download-outline" size={18} color={COLORS.apple.primary} />
                </Pressable>
                <Pressable onPress={() => handleDelete(shot)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.apple.danger} />
                </Pressable>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}

      <Modal visible={preview !== null} transparent animationType="fade" onRequestClose={() => setPreview(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {preview && (
              <>
                <Image source={{ uri: preview.filePath }} style={styles.previewImage} resizeMode="contain" />
                <Text style={styles.previewDate}>
                  {new Date(preview.capturedAt).toLocaleString('tr-TR')}
                </Text>
                <View style={styles.modalActions}>
                  <AppleButton title="İndir" onPress={() => handleDownload(preview)} style={styles.modalBtn} />
                  <AppleButton
                    title="Kapat"
                    onPress={() => setPreview(null)}
                    variant="secondary"
                    style={styles.modalBtn}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </AppleCard>
  );
}

const styles = StyleSheet.create({
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF8E6',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  pendingText: {
    fontSize: 14,
    color: COLORS.apple.warning,
    fontWeight: '600',
  },
  captureBtn: {
    marginBottom: 8,
  },
  thumbRow: {
    gap: 10,
    paddingTop: 8,
  },
  thumbWrap: {
    width: 120,
  },
  thumb: {
    width: 120,
    height: 200,
    borderRadius: 10,
    backgroundColor: COLORS.apple.background,
  },
  thumbActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingHorizontal: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.apple.card,
    borderRadius: 16,
    padding: 16,
  },
  previewImage: {
    width: '100%',
    height: 420,
    borderRadius: 10,
    backgroundColor: '#000',
  },
  previewDate: {
    fontSize: 13,
    color: COLORS.apple.secondary,
    marginTop: 10,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  modalBtn: {
    flex: 1,
    marginTop: 0,
  },
});
