import { container } from '../../core/di/ServiceContainer';
import { DeviceInfo } from '../../shared/types';

export class RegisterDeviceUseCase {
  async execute(): Promise<DeviceInfo> {
    return container.deviceRepository.register();
  }
}

export class GetAllDevicesUseCase {
  async execute(): Promise<DeviceInfo[]> {
    return container.deviceRepository.getAll();
  }
}

export class GetDeviceByIdUseCase {
  async execute(id: string): Promise<DeviceInfo | null> {
    return container.deviceRepository.getById(id);
  }
}

export class RefreshDeviceUseCase {
  async execute(): Promise<DeviceInfo> {
    return container.deviceRepository.refresh();
  }
}

export class FetchDeviceLocationUseCase {
  async execute(deviceId: string): Promise<DeviceInfo> {
    return container.deviceRepository.fetchCurrentLocation(deviceId);
  }
}
