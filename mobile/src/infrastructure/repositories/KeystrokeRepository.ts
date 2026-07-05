import * as Crypto from 'expo-crypto';
import { IKeystrokeRepository, KeystrokeLogMetadata } from '../../core/interfaces/IKeystrokeRepository';
import { IProfileRepository } from '../../core/interfaces/IProfileRepository';
import { DayLogGroup, HourLogGroup, KeystrokeLog } from '../../shared/types';
import { aggregateTextLogs } from '../../shared/utils/logAggregator';
import { DatabaseService } from '../database/DatabaseService';
import { DeviceRepository } from './DeviceRepository';

function generateId(): string {
  return Crypto.randomUUID();
}

export class KeystrokeRepository implements IKeystrokeRepository {
  private deviceRepo: DeviceRepository;

  constructor(
    private readonly database: DatabaseService,
    private readonly profileRepository: IProfileRepository
  ) {
    this.deviceRepo = new DeviceRepository(database, profileRepository);
  }

  async log(content: string, contextApp?: string, metadata?: KeystrokeLogMetadata): Promise<KeystrokeLog | null> {
    const profile = await this.profileRepository.getOrCreate('user');
    const device = await this.deviceRepo.getCurrent();
    const now = new Date();
    const loggedAt = metadata?.loggedAt ?? now.toISOString();
    const parsedDate = metadata?.logDate ?? loggedAt.split('T')[0];
    const parsedHour = metadata?.logHour ?? now.getHours();

    const entry: KeystrokeLog = {
      id: generateId(),
      profileId: profile.id,
      deviceId: device?.id ?? '',
      content,
      contextApp: contextApp ?? null,
      loggedAt,
      logDate: parsedDate,
      logHour: parsedHour,
    };

    const db = this.database.getDb();

    const duplicate = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM keystroke_logs
       WHERE device_id = ? AND content = ?
       AND logged_at >= datetime(?, '-10 seconds')
       LIMIT 1`,
      [entry.deviceId, entry.content, entry.loggedAt]
    );
    if (duplicate) return null;

    await db.runAsync(
      `INSERT INTO keystroke_logs (id, profile_id, device_id, content, context_app, logged_at, log_date, log_hour, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        entry.id, entry.profileId, entry.deviceId, entry.content,
        entry.contextApp, entry.loggedAt, entry.logDate, entry.logHour,
      ]
    );
    return entry;
  }

  async getAllGroupedByDay(): Promise<DayLogGroup[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM keystroke_logs ORDER BY logged_at DESC'
    );
    return this.groupByDay(aggregateTextLogs(rows.map((r) => this.mapRow(r))));
  }

  async getByProfileId(profileId: string): Promise<DayLogGroup[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM keystroke_logs WHERE profile_id = ? ORDER BY logged_at DESC',
      [profileId]
    );
    return this.groupByDay(aggregateTextLogs(rows.map((r) => this.mapRow(r))));
  }

  async getByDeviceId(deviceId: string): Promise<DayLogGroup[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM keystroke_logs WHERE device_id = ? ORDER BY logged_at DESC',
      [deviceId]
    );
    return this.groupByDay(aggregateTextLogs(rows.map((r) => this.mapRow(r))));
  }

  async getLogCountsByDevice(): Promise<Record<string, number>> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<{ device_id: string; count: number }>(
      `SELECT device_id, COUNT(*) as count
       FROM keystroke_logs
       WHERE device_id != '' AND length(content) > 1
       GROUP BY device_id`
    );
    const counts: Record<string, number> = {};
    for (const row of rows) {
      counts[row.device_id] = row.count;
    }
    return counts;
  }

  async getRecent(limit = 50): Promise<KeystrokeLog[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM keystroke_logs ORDER BY logged_at DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => this.mapRow(r));
  }

  async deleteByDeviceId(deviceId: string): Promise<number> {
    const db = this.database.getDb();
    const result = await db.runAsync('DELETE FROM keystroke_logs WHERE device_id = ?', [deviceId]);
    return result.changes ?? 0;
  }

  async syncPendingLogs(): Promise<void> {
    // Supabase sync placeholder - marks local logs as synced when cloud is configured
    const db = this.database.getDb();
    await db.runAsync('UPDATE keystroke_logs SET synced = 1 WHERE synced = 0');
  }

  private groupByDay(logs: KeystrokeLog[]): DayLogGroup[] {
    const dayMap = new Map<string, Map<number, KeystrokeLog[]>>();

    for (const log of logs) {
      if (!dayMap.has(log.logDate)) dayMap.set(log.logDate, new Map());
      const hourMap = dayMap.get(log.logDate)!;
      if (!hourMap.has(log.logHour)) hourMap.set(log.logHour, []);
      hourMap.get(log.logHour)!.push(log);
    }

    const groups: DayLogGroup[] = [];
    for (const [date, hourMap] of dayMap) {
      const hours: HourLogGroup[] = [];
      let totalCount = 0;
      for (const [hour, hourLogs] of hourMap) {
        hours.push({ hour, logs: hourLogs });
        totalCount += hourLogs.length;
      }
      hours.sort((a, b) => b.hour - a.hour);
      groups.push({ date, hours, totalCount });
    }

    groups.sort((a, b) => b.date.localeCompare(a.date));
    return groups;
  }

  private mapRow(row: Record<string, unknown>): KeystrokeLog {
    return {
      id: row.id as string,
      profileId: row.profile_id as string,
      deviceId: row.device_id as string,
      content: row.content as string,
      contextApp: row.context_app as string | null,
      loggedAt: row.logged_at as string,
      logDate: row.log_date as string,
      logHour: row.log_hour as number,
    };
  }
}
