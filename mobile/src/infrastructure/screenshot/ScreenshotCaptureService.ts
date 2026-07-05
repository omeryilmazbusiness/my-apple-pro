import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import { hasNativeModule } from '../../shared/utils/nativeModuleGuard';
import { DeviceScreenshot } from '../../shared/types';

const SCREENSHOTS_DIR = `${FileSystem.documentDirectory}screenshots/`;

export class ScreenshotCaptureService {
  async capture(deviceId: string): Promise<DeviceScreenshot> {
    if (!hasNativeModule('RNViewShot')) {
      throw new Error(
        'Ekran görüntüsü modülü yüklü değil. Uygulamayı yeniden derleyin: npm run ios:device'
      );
    }

    const { captureScreen } = await import('react-native-view-shot');
    await FileSystem.makeDirectoryAsync(SCREENSHOTS_DIR, { intermediates: true });
    const id = Crypto.randomUUID();
    const destPath = `${SCREENSHOTS_DIR}${id}.png`;

    const tempUri = await captureScreen({
      format: 'png',
      quality: 0.92,
    });

    await FileSystem.moveAsync({ from: tempUri, to: destPath });

    return {
      id,
      deviceId,
      filePath: destPath,
      capturedAt: new Date().toISOString(),
    };
  }
}

export const screenshotCaptureService = new ScreenshotCaptureService();
