export type UserRole = 'admin' | 'user';

export interface Profile {
  id: string;
  role: UserRole;
  deviceId: string;
  passwordHash: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceInfo {
  id: string;
  profileId: string;
  deviceName: string;
  deviceModel: string;
  osVersion: string;
  ipAddress: string;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  lastSeen: string;
  createdAt: string;
}

export interface KeystrokeLog {
  id: string;
  profileId: string;
  deviceId: string;
  content: string;
  contextApp: string | null;
  loggedAt: string;
  logDate: string;
  logHour: number;
}

export interface DayLogGroup {
  date: string;
  hours: HourLogGroup[];
  totalCount: number;
}

export interface HourLogGroup {
  hour: number;
  logs: KeystrokeLog[];
}

export interface AuthSession {
  profileId: string;
  role: UserRole;
  isAuthenticated: boolean;
}

export interface PasswordAssignment {
  role: UserRole;
  password: string;
}

export type AudioRecordingStatus = 'idle' | 'recording' | 'completed';

export interface AudioRecording {
  id: string;
  deviceId: string;
  filePath: string;
  durationMs: number;
  recordedAt: string;
}

export interface AudioRecordingCommand {
  commandId: string;
  targetDeviceId: string;
  action: 'start' | 'stop';
  requestedAt: string;
}

export interface AudioRecordingState {
  deviceId: string;
  status: AudioRecordingStatus;
  commandId: string | null;
  recordingId: string | null;
  startedAt: string | null;
  updatedAt: string;
}

export interface ScreenshotCommand {
  commandId: string;
  targetDeviceId: string;
  requestedAt: string;
}

export type ScreenshotStatus = 'pending' | 'capturing' | 'completed' | 'failed';

export interface ScreenshotState {
  deviceId: string;
  status: ScreenshotStatus;
  commandId: string | null;
  screenshotId: string | null;
  updatedAt: string;
}

export interface DeviceScreenshot {
  id: string;
  deviceId: string;
  filePath: string;
  capturedAt: string;
}
