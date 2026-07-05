import { AudioRecording } from '../../shared/types';

export interface IAudioRecordingRepository {
  save(recording: AudioRecording): Promise<void>;
  getByDeviceId(deviceId: string): Promise<AudioRecording[]>;
  getById(id: string): Promise<AudioRecording | null>;
  deleteById(id: string): Promise<void>;
}
