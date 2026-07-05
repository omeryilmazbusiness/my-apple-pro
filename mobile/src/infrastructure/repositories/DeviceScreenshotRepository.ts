import { IDeviceScreenshotRepository } from '../../core/interfaces/IDeviceScreenshotRepository';
import { DeviceScreenshot } from '../../shared/types';
import { DatabaseService } from '../database/DatabaseService';

export class DeviceScreenshotRepository implements IDeviceScreenshotRepository {
  constructor(private readonly database: DatabaseService) {}

  async save(screenshot: DeviceScreenshot): Promise<void> {
    const db = this.database.getDb();
    await db.runAsync(
      `INSERT INTO device_screenshots (id, device_id, file_path, captured_at)
       VALUES (?, ?, ?, ?)`,
      [screenshot.id, screenshot.deviceId, screenshot.filePath, screenshot.capturedAt]
    );
  }

  async getByDeviceId(deviceId: string): Promise<DeviceScreenshot[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM device_screenshots WHERE device_id = ? ORDER BY captured_at DESC',
      [deviceId]
    );
    return rows.map((row) => this.mapRow(row));
  }

  async deleteById(id: string): Promise<void> {
    const db = this.database.getDb();
    await db.runAsync('DELETE FROM device_screenshots WHERE id = ?', [id]);
  }

  private mapRow(row: Record<string, unknown>): DeviceScreenshot {
    return {
      id: row.id as string,
      deviceId: row.device_id as string,
      filePath: row.file_path as string,
      capturedAt: row.captured_at as string,
    };
  }
}
