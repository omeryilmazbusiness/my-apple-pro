import { handleSilentWake } from '../../infrastructure/background/silentWakeHandler';
import { wakeRequestBridge } from '../../infrastructure/native/WakeRequestBridge';
import { screenshotCommandBridge } from '../../infrastructure/native/ScreenshotCommandBridge';
import { container } from '../../core/di/ServiceContainer';
import { DeviceScreenshot, ScreenshotState } from '../../shared/types';

export class RequestDeviceScreenshotUseCase {
  execute(deviceId: string) {
    const command = screenshotCommandBridge.requestCapture(deviceId);
    wakeRequestBridge.requestWake('screenshot', command.commandId, deviceId);
    handleSilentWake(`myapplepro://silent-wake?reason=screenshot&commandId=${command.commandId}`).catch(
      () => {}
    );
    return command;
  }
}

export class GetScreenshotStateUseCase {
  execute(): ScreenshotState | null {
    return screenshotCommandBridge.getState();
  }
}

export class GetDeviceScreenshotsUseCase {
  async execute(deviceId: string): Promise<DeviceScreenshot[]> {
    return container.deviceScreenshotRepository.getByDeviceId(deviceId);
  }
}

export class SaveDeviceScreenshotUseCase {
  async execute(screenshot: DeviceScreenshot): Promise<void> {
    await container.deviceScreenshotRepository.save(screenshot);
  }
}

export class DeleteDeviceScreenshotUseCase {
  async execute(id: string, filePath: string): Promise<void> {
    await container.deviceScreenshotRepository.deleteById(id);
    const { deleteLocalFile } = await import('../../shared/utils/fileShare');
    await deleteLocalFile(filePath);
  }
}
