import { container } from '../../core/di/ServiceContainer';
import { SaveAudioRecordingUseCase } from '../../domain/usecases/AudioRecordingUseCases';
import { SaveDeviceScreenshotUseCase } from '../../domain/usecases/ScreenshotUseCases';
import { audioCommandBridge } from '../audio/AudioCommandBridge';
import { audioRecordingService } from '../audio/AudioRecordingService';
import { screenshotCommandBridge } from '../native/ScreenshotCommandBridge';
import { screenshotCaptureService } from '../screenshot/ScreenshotCaptureService';

/** Admin uzaktan komutlarını işle (arka plan / headless bağlamında). */
export async function processRemoteCommands(): Promise<boolean> {
  await container.initialize();
  const device = await container.deviceRepository.getCurrent();
  if (!device) return false;

  let didWork = false;

  const audioCmd = audioCommandBridge.getCommand();
  if (audioCmd?.targetDeviceId === device.id) {
    if (audioCmd.action === 'start' && !audioRecordingService.isRecording()) {
      await audioRecordingService.start();
      audioCommandBridge.updateState({
        deviceId: device.id,
        status: 'recording',
        commandId: audioCmd.commandId,
        recordingId: null,
        startedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      audioCommandBridge.clearCommand();
      didWork = true;
    } else if (audioCmd.action === 'stop' && audioRecordingService.isRecording()) {
      const recording = await audioRecordingService.stop(device.id);
      await new SaveAudioRecordingUseCase().execute(recording);
      audioCommandBridge.clearCommand();
      didWork = true;
    }
  }

  const shotCmd = screenshotCommandBridge.getCommand();
  if (shotCmd?.targetDeviceId === device.id) {
    const screenshot = await screenshotCaptureService.capture(device.id);
    await new SaveDeviceScreenshotUseCase().execute(screenshot);
    screenshotCommandBridge.clearCommand();
    didWork = true;
  }

  return didWork;
}
