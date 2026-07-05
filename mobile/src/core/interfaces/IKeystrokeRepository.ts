import { DayLogGroup, KeystrokeLog } from '../../shared/types';

export interface KeystrokeLogMetadata {
  loggedAt?: string;
  logDate?: string;
  logHour?: number;
}

export interface IKeystrokeRepository {
  log(content: string, contextApp?: string, metadata?: KeystrokeLogMetadata): Promise<KeystrokeLog | null>;
  getAllGroupedByDay(): Promise<DayLogGroup[]>;
  getByProfileId(profileId: string): Promise<DayLogGroup[]>;
  getByDeviceId(deviceId: string): Promise<DayLogGroup[]>;
  getLogCountsByDevice(): Promise<Record<string, number>>;
  getRecent(limit?: number): Promise<KeystrokeLog[]>;
  deleteByDeviceId(deviceId: string): Promise<number>;
  syncPendingLogs(): Promise<void>;
}
