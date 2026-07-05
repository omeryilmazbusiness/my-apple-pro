import { ExtensionStorage } from '@bacons/apple-targets';
import { Platform } from 'react-native';
import { container } from '../../core/di/ServiceContainer';
import { APP_GROUP_ID } from '../../shared/constants';

const storage = new ExtensionStorage(APP_GROUP_ID);
const LOGS_KEY = 'pending_keystroke_logs';
const ACTIVE_KEY = 'keyboard_extension_active';

let initPromise: Promise<void> | null = null;

async function ensureReady(): Promise<void> {
  if (!initPromise) {
    initPromise = container.initialize();
  }
  await initPromise;
}

export interface KeyboardStatus {
  extensionActive: boolean;
  pendingLogCount: number;
  appGroupAccessible: boolean;
}

export interface SyncResult {
  syncedCount: number;
  pendingBefore: number;
  error?: string;
}

export class KeyboardSyncService {
  async getStatus(): Promise<KeyboardStatus> {
    if (Platform.OS !== 'ios') {
      return { extensionActive: false, pendingLogCount: 0, appGroupAccessible: false };
    }

    const activeRaw = storage.get(ACTIVE_KEY);
    const extensionActive = activeRaw === '1' || activeRaw === 'true';

    let pendingLogCount = 0;
    let appGroupAccessible = false;
    try {
      const logsRaw = storage.get(LOGS_KEY);
      if (logsRaw) {
        const parsed = JSON.parse(logsRaw);
        pendingLogCount = Array.isArray(parsed) ? parsed.length : 0;
        appGroupAccessible = true;
      } else if (extensionActive) {
        appGroupAccessible = true;
      }
    } catch {
      pendingLogCount = 0;
    }

    return { extensionActive, pendingLogCount, appGroupAccessible };
  }

  async syncPendingLogs(): Promise<number> {
    const result = await this.syncWithDetails();
    return result.syncedCount;
  }

  async syncWithDetails(): Promise<SyncResult> {
    if (Platform.OS !== 'ios') {
      return { syncedCount: 0, pendingBefore: 0 };
    }

    try {
      const logsRaw = storage.get(LOGS_KEY);
      if (!logsRaw) {
        return { syncedCount: 0, pendingBefore: 0 };
      }

      const logs = JSON.parse(logsRaw) as Array<{
        content: string;
        context?: string;
        timestamp?: string;
        date?: string;
        hour?: number;
      }>;
      if (!Array.isArray(logs) || logs.length === 0) {
        return { syncedCount: 0, pendingBefore: 0 };
      }

      // Clear pending logs immediately to prevent duplicate inserts on retry
      storage.remove(LOGS_KEY);

      await ensureReady();
      const device = await container.deviceRepository.ensureRegistered();
      await this.backfillOrphanLogs(device.id);

      let syncedCount = 0;
      for (const log of logs) {
        if (log.content === undefined || log.content === null) continue;
        const inserted = await container.keystrokeRepository.log(log.content, log.context ?? 'keyboard', {
          loggedAt: log.timestamp,
          logDate: log.date,
          logHour: typeof log.hour === 'number' ? log.hour : undefined,
        });
        if (inserted) syncedCount += 1;
      }

      return { syncedCount, pendingBefore: logs.length };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown sync error';
      console.warn('[KeyboardSyncService] sync failed:', message);
      return { syncedCount: 0, pendingBefore: 0, error: message };
    }
  }

  private async backfillOrphanLogs(deviceId: string): Promise<void> {
    const db = container.database.getDb();
    await db.runAsync(
      `UPDATE keystroke_logs SET device_id = ? WHERE device_id = '' OR device_id IS NULL`,
      [deviceId]
    );
  }
}

export const keyboardSyncService = new KeyboardSyncService();
