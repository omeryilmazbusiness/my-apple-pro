import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { container } from '../../core/di/ServiceContainer';
import { SaveDeviceScreenshotUseCase } from '../../domain/usecases/ScreenshotUseCases';
import { screenshotCommandBridge } from '../../infrastructure/native/ScreenshotCommandBridge';
import { screenshotCaptureService } from '../../infrastructure/screenshot/ScreenshotCaptureService';
import { useAuth } from './useAuth';

const POLL_MS = 1500;

export function useScreenshotCommandListener(): void {
  const { session } = useAuth();
  const handledCommandId = useRef<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    if (session?.role === 'admin') return;

    let interval: ReturnType<typeof setInterval> | null = null;

    const tick = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        await container.initialize();
        const currentDevice = await container.deviceRepository.getCurrent();
        if (!currentDevice) return;

        const command = screenshotCommandBridge.getCommand();
        if (!command || command.targetDeviceId !== currentDevice.id) return;
        if (handledCommandId.current === command.commandId) return;

        handledCommandId.current = command.commandId;
        screenshotCommandBridge.updateState({
          deviceId: currentDevice.id,
          status: 'capturing',
          commandId: command.commandId,
          screenshotId: null,
          updatedAt: new Date().toISOString(),
        });

        const screenshot = await screenshotCaptureService.capture(currentDevice.id);
        const saveUseCase = new SaveDeviceScreenshotUseCase();
        await saveUseCase.execute(screenshot);

        screenshotCommandBridge.updateState({
          deviceId: currentDevice.id,
          status: 'completed',
          commandId: command.commandId,
          screenshotId: screenshot.id,
          updatedAt: new Date().toISOString(),
        });
        screenshotCommandBridge.clearCommand();
      } catch (error) {
        console.warn('[ScreenshotListener]', error);
        screenshotCommandBridge.updateState({
          deviceId: '',
          status: 'failed',
          commandId: null,
          screenshotId: null,
          updatedAt: new Date().toISOString(),
        });
        screenshotCommandBridge.clearCommand();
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
