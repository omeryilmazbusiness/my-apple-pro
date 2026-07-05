import { DeviceScreenshot } from '../../shared/types';

export interface IDeviceScreenshotRepository {
  save(screenshot: DeviceScreenshot): Promise<void>;
  getByDeviceId(deviceId: string): Promise<DeviceScreenshot[]>;
  deleteById(id: string): Promise<void>;
}
