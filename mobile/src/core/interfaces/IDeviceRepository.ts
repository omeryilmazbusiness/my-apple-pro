import { DeviceInfo } from '../../shared/types';

export interface IDeviceRepository {
  register(): Promise<DeviceInfo>;
  updateLocation(latitude: number, longitude: number): Promise<void>;
  updateIpAddress(ip: string): Promise<void>;
  getAll(): Promise<DeviceInfo[]>;
  getById(id: string): Promise<DeviceInfo | null>;
  getCurrent(): Promise<DeviceInfo | null>;
  refresh(): Promise<DeviceInfo>;
  ensureRegistered(): Promise<DeviceInfo>;
  fetchCurrentLocation(deviceId: string): Promise<DeviceInfo>;
}
