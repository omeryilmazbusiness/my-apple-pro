import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { AudioRecording } from '../../shared/types';
import { hasAudioModule, loadAudioModule } from '../../shared/utils/nativeModuleGuard';

const RECORDINGS_DIR = `${FileSystem.documentDirectory}recordings/`;

type AudioRecorder = {
  isRecording: boolean;
  uri: string | null;
  prepareToRecordAsync: () => Promise<void>;
  record: () => void;
  stop: () => Promise<void>;
  remove?: () => void;
};

export class AudioRecordingService {
  private recorder: AudioRecorder | null = null;
  private startedAt: number | null = null;

  async ensurePermissions(): Promise<void> {
    if (!hasAudioModule()) {
      throw new Error('ExpoAudio modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device');
    }

    const { requestRecordingPermissionsAsync, setAudioModeAsync } = await loadAudioModule();
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) {
      throw new Error('Mikrofon izni verilmedi. Ayarlar → Gizlilik → Mikrofon');
    }
    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
      shouldPlayInBackground: true,
    });
  }

  isRecording(): boolean {
    return this.recorder?.isRecording ?? false;
  }

  async start(): Promise<void> {
    if (this.recorder?.isRecording) return;
    await this.ensurePermissions();

    const { AudioModule, RecordingPresets } = await loadAudioModule();
    const recorder = new AudioModule.AudioRecorder(RecordingPresets.HIGH_QUALITY);
    await recorder.prepareToRecordAsync();
    recorder.record();
    this.recorder = recorder;
    this.startedAt = Date.now();
  }

  async stop(deviceId: string): Promise<AudioRecording> {
    if (!this.recorder) {
      throw new Error('Aktif kayıt bulunamadı');
    }

    const recorder = this.recorder;
    const startedAt = this.startedAt ?? Date.now();
    this.recorder = null;
    this.startedAt = null;

    await recorder.stop();
    const tempUri = recorder.uri;
    this.disposeRecorder(recorder);

    if (!tempUri) {
      throw new Error('Kayıt dosyası oluşturulamadı');
    }

    await FileSystem.makeDirectoryAsync(RECORDINGS_DIR, { intermediates: true });
    const id = Crypto.randomUUID();
    const ext = Platform.OS === 'ios' ? 'm4a' : 'mp4';
    const destPath = `${RECORDINGS_DIR}${id}.${ext}`;
    await FileSystem.moveAsync({ from: tempUri, to: destPath });

    const durationMs = Math.max(0, Date.now() - startedAt);
    return {
      id,
      deviceId,
      filePath: destPath,
      durationMs,
      recordedAt: new Date().toISOString(),
    };
  }

  async cancel(): Promise<void> {
    if (!this.recorder) return;
    const recorder = this.recorder;
    this.recorder = null;
    this.startedAt = null;
    try {
      if (recorder.isRecording) {
        await recorder.stop();
      }
      const uri = recorder.uri;
      this.disposeRecorder(recorder);
      if (uri) await FileSystem.deleteAsync(uri, { idempotent: true });
    } catch {
      // ignore cleanup errors
    }
  }

  private disposeRecorder(recorder: AudioRecorder): void {
    recorder.remove?.();
  }
}

export const audioRecordingService = new AudioRecordingService();
