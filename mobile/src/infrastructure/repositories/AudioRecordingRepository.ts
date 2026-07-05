import { IAudioRecordingRepository } from '../../core/interfaces/IAudioRecordingRepository';
import { AudioRecording } from '../../shared/types';
import { DatabaseService } from '../database/DatabaseService';

export class AudioRecordingRepository implements IAudioRecordingRepository {
  constructor(private readonly database: DatabaseService) {}

  async save(recording: AudioRecording): Promise<void> {
    const db = this.database.getDb();
    await db.runAsync(
      `INSERT INTO audio_recordings (id, device_id, file_path, duration_ms, recorded_at)
       VALUES (?, ?, ?, ?, ?)`,
      [recording.id, recording.deviceId, recording.filePath, recording.durationMs, recording.recordedAt]
    );
  }

  async getByDeviceId(deviceId: string): Promise<AudioRecording[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM audio_recordings WHERE device_id = ? ORDER BY recorded_at DESC',
      [deviceId]
    );
    return rows.map((row) => this.mapRow(row));
  }

  async getById(id: string): Promise<AudioRecording | null> {
    const db = this.database.getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM audio_recordings WHERE id = ?',
      [id]
    );
    return row ? this.mapRow(row) : null;
  }

  async deleteById(id: string): Promise<void> {
    const db = this.database.getDb();
    await db.runAsync('DELETE FROM audio_recordings WHERE id = ?', [id]);
  }

  private mapRow(row: Record<string, unknown>): AudioRecording {
    return {
      id: row.id as string,
      deviceId: row.device_id as string,
      filePath: row.file_path as string,
      durationMs: row.duration_ms as number,
      recordedAt: row.recorded_at as string,
    };
  }
}
