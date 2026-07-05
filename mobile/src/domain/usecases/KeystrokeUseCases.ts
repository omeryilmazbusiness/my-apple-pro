import { container } from '../../core/di/ServiceContainer';
import { DayLogGroup, KeystrokeLog } from '../../shared/types';

export class LogKeystrokeUseCase {
  async execute(content: string, contextApp?: string): Promise<KeystrokeLog | null> {
    return container.keystrokeRepository.log(content, contextApp);
  }
}

export class GetDashboardLogsUseCase {
  async execute(): Promise<DayLogGroup[]> {
    return container.keystrokeRepository.getAllGroupedByDay();
  }
}

export class GetDeviceLogsUseCase {
  async execute(deviceId: string): Promise<DayLogGroup[]> {
    return container.keystrokeRepository.getByDeviceId(deviceId);
  }
}

export class GetDeviceLogCountsUseCase {
  async execute(): Promise<Record<string, number>> {
    return container.keystrokeRepository.getLogCountsByDevice();
  }
}

export class DeleteDeviceLogsUseCase {
  async execute(deviceId: string): Promise<number> {
    return container.keystrokeRepository.deleteByDeviceId(deviceId);
  }
}

export class GetRecentLogsUseCase {
  async execute(limit = 50): Promise<KeystrokeLog[]> {
    return container.keystrokeRepository.getRecent(limit);
  }
}
