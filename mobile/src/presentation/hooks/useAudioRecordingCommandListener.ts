import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { container } from '../../core/di/ServiceContainer';
import { SaveAudioRecordingUseCase } from '../../domain/usecases/AudioRecordingUseCases';
import { audioCommandBridge } from '../../infrastructure/audio/AudioCommandBridge';
import { audioRecordingService } from '../../infrastructure/audio/AudioRecordingService';
import { useAuth } from './useAuth';

const POLL_MS = 1500;

export function useAudioRecordingCommandListener(): void {
  const { session } = useAuth();
  const handledCommandId = useRef<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    // Admin oturumunda uzaktan kayıt çalıştırma — yanlış ekranda kayıt alınmasın
    if (session?.role === 'admin') return;

    let interval: ReturnType<typeof setInterval> | null = null;

    const tick = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        await container.initialize();
        const currentDevice = await container.deviceRepository.getCurrent();
        if (!currentDevice) return;

        const command = audioCommandBridge.getCommand();
        if (!command || command.targetDeviceId !== currentDevice.id) return;
        if (handledCommandId.current === command.commandId) return;

        if (command.action === 'start') {
          handledCommandId.current = command.commandId;
          await audioRecordingService.start();
          audioCommandBridge.updateState({
            deviceId: currentDevice.id,
            status: 'recording',
            commandId: command.commandId,
            recordingId: null,
            startedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          audioCommandBridge.clearCommand();
          return;
        }

        if (command.action === 'stop' && audioRecordingService.isRecording()) {
          handledCommandId.current = command.commandId;
          const recording = await audioRecordingService.stop(currentDevice.id);
          const saveUseCase = new SaveAudioRecordingUseCase();
          await saveUseCase.execute(recording);
          audioCommandBridge.updateState({
            deviceId: currentDevice.id,
            status: 'completed',
            commandId: command.commandId,
            recordingId: recording.id,
            startedAt: recording.recordedAt,
            updatedAt: new Date().toISOString(),
          });
          audioCommandBridge.clearCommand();
        }
      } catch (error) {
        console.warn('[AudioRecordingListener]', error);
        await audioRecordingService.cancel();
      } finally {
        busy.current = false;
      }
    };

    tick();
    interval = setInterval(tick, POLL_MS);

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' || state === 'background') tick();
    });

    return () => {
      if (interval) clearInterval(interval);
      sub.remove();
    };
  }, [session?.role]);
}
