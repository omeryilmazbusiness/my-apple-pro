import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  DeleteAudioRecordingUseCase,
  GetAudioRecordingStateUseCase,
  GetDeviceAudioRecordingsUseCase,
  StartAudioRecordingUseCase,
  StopAudioRecordingUseCase,
} from '../../domain/usecases/AudioRecordingUseCases';
import { COLORS } from '../../shared/constants';
import { AudioRecording, AudioRecordingState } from '../../shared/types';
import { shareLocalFile } from '../../shared/utils/fileShare';
import { hasAudioModule, loadAudioModule } from '../../shared/utils/nativeModuleGuard';
import { AppleButton } from './AppleButton';
import { AppleCard } from './AppleCard';

interface AudioRecordingPanelProps {
  deviceId: string;
  onRecordingsChanged?: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export function AudioRecordingPanel({ deviceId, onRecordingsChanged }: AudioRecordingPanelProps) {
  const [state, setState] = useState<AudioRecordingState | null>(null);
  const [recordings, setRecordings] = useState<AudioRecording[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const playerRef = useRef<{ pause: () => void; remove: () => void; play: () => void } | null>(null);

  const refresh = useCallback(async () => {
    const stateUseCase = new GetAudioRecordingStateUseCase();
    const listUseCase = new GetDeviceAudioRecordingsUseCase();
    const [nextState, list] = await Promise.all([
      Promise.resolve(stateUseCase.execute()),
      listUseCase.execute(deviceId),
    ]);
    setState(nextState?.deviceId === deviceId ? nextState : null);
    setRecordings(list);
  }, [deviceId]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 2000);
    return () => clearInterval(interval);
  }, [refresh]);

  useEffect(() => {
    return () => {
      playerRef.current?.remove();
      playerRef.current = null;
    };
  }, []);

  const isRecording = state?.status === 'recording';

  const handleStart = async () => {
    try {
      const useCase = new StartAudioRecordingUseCase();
      useCase.execute(deviceId);
      Alert.alert(
        'Kayıt Başlatıldı',
        'Komut gönderildi. iOS kısıtı nedeniyle hedef cihazda uygulama açık değilse kayıt başlamaz. Klavye logları uygulama açılmadan senkronlanır.'
      );
      await refresh();
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Kayıt başlatılamadı');
    }
  };

  const handleStop = async () => {
    try {
      const useCase = new StopAudioRecordingUseCase();
      useCase.execute(deviceId);
      await refresh();
      onRecordingsChanged?.();
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Kayıt durdurulamadı');
    }
  };

  const handlePlay = async (recording: AudioRecording) => {
    try {
      if (!hasAudioModule()) {
        Alert.alert('Hata', 'ExpoAudio modülü bulunamadı. Uygulamayı yeniden derleyin.');
        return;
      }

      if (playingId === recording.id) {
        playerRef.current?.pause();
        playerRef.current?.remove();
        playerRef.current = null;
        setPlayingId(null);
        return;
      }

      const { createAudioPlayer } = await loadAudioModule();
      playerRef.current?.remove();
      const player = createAudioPlayer({ uri: recording.filePath });
      playerRef.current = player;
      setPlayingId(recording.id);

      const subscription = player.addListener('playbackStatusUpdate', (status: { didJustFinish?: boolean }) => {
        if (status.didJustFinish) {
          setPlayingId(null);
          player.remove();
          if (playerRef.current === player) {
            playerRef.current = null;
          }
          subscription.remove();
        }
      });

      player.play();
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Kayıt oynatılamadı');
    }
  };

  const handleDownload = async (recording: AudioRecording) => {
    try {
      await shareLocalFile(recording.filePath, 'audio/mp4');
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'İndirilemedi');
    }
  };

  const handleDelete = (recording: AudioRecording) => {
    Alert.alert('Sil', 'Bu ses kaydı silinsin mi?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          if (playingId === recording.id) {
            playerRef.current?.remove();
            playerRef.current = null;
            setPlayingId(null);
          }
          const useCase = new DeleteAudioRecordingUseCase();
          await useCase.execute(recording.id, recording.filePath);
          await refresh();
          onRecordingsChanged?.();
        },
      },
    ]);
  };

  return (
    <AppleCard title="Ses Kaydı">
      {isRecording && (
        <View style={styles.recordingBanner}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>Ortam dinlemesi devam ediyor...</Text>
        </View>
      )}

      <View style={styles.actions}>
        {!isRecording ? (
          <AppleButton title="Ses Kaydı Al" onPress={handleStart} style={styles.actionBtn} />
        ) : (
          <AppleButton
            title="Sonlandır"
            onPress={handleStop}
            variant="danger"
            style={styles.actionBtn}
          />
        )}
      </View>

      {recordings.length > 0 && (
        <View style={styles.list}>
          <Text style={styles.listTitle}>Kaydedilen Sesler</Text>
          {recordings.map((item) => (
            <Pressable
              key={item.id}
              style={styles.recordingRow}
              onPress={() => handlePlay(item)}
            >
              <Ionicons
                name={playingId === item.id ? 'pause-circle' : 'play-circle'}
                size={28}
                color={COLORS.apple.primary}
              />
              <View style={styles.recordingMeta}>
                <Text style={styles.recordingDate}>
                  {new Date(item.recordedAt).toLocaleString('tr-TR')}
                </Text>
                <Text style={styles.recordingDuration}>{formatDuration(item.durationMs)}</Text>
              </View>
              <Pressable onPress={() => handleDownload(item)} hitSlop={8}>
                <Ionicons name="download-outline" size={22} color={COLORS.apple.primary} />
              </Pressable>
              <Pressable onPress={() => handleDelete(item)} hitSlop={8}>
                <Ionicons name="trash-outline" size={22} color={COLORS.apple.danger} />
              </Pressable>
            </Pressable>
          ))}
        </View>
      )}
    </AppleCard>
  );
}

const styles = StyleSheet.create({
  recordingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF3F3',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
  },
  recordingText: {
    fontSize: 14,
    color: '#FF3B30',
    fontWeight: '600',
  },
  actions: {
    marginBottom: 4,
  },
  actionBtn: {
    marginTop: 0,
  },
  list: {
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.apple.separator,
    paddingTop: 12,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.apple.text,
    marginBottom: 8,
  },
  recordingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  recordingMeta: {
    flex: 1,
  },
  recordingDate: {
    fontSize: 14,
    color: COLORS.apple.text,
    fontWeight: '500',
  },
  recordingDuration: {
    fontSize: 12,
    color: COLORS.apple.secondary,
    marginTop: 2,
  },
});
