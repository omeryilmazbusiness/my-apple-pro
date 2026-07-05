import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import { KeystrokeLog } from '../types';

function escapeCsv(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export async function exportLogsToExcelCsv(deviceId: string, logs: KeystrokeLog[]): Promise<string> {
  const header = ['Tarih', 'Saat', 'İçerik', 'Uygulama', 'Cihaz ID'].join(',');
  const rows = logs.map((log) => {
    const date = new Date(log.loggedAt);
    return [
      escapeCsv(log.logDate),
      escapeCsv(date.toLocaleTimeString('tr-TR')),
      escapeCsv(log.content),
      escapeCsv(log.contextApp ?? ''),
      escapeCsv(log.deviceId),
    ].join(',');
  });

  const csv = `\uFEFF${header}\n${rows.join('\n')}`;
  const dir = `${FileSystem.documentDirectory}exports/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const filePath = `${dir}logs-${deviceId.slice(0, 8)}-${Date.now()}.csv`;
  await FileSystem.writeAsStringAsync(filePath, csv, { encoding: 'utf8' });
  return filePath;
}

export function flattenDayLogs(groups: { hours: { logs: KeystrokeLog[] }[] }[]): KeystrokeLog[] {
  const all: KeystrokeLog[] = [];
  for (const day of groups) {
    for (const hour of day.hours) {
      all.push(...hour.logs);
    }
  }
  return all.sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
}

export async function uniqueExportPath(prefix: string, ext: string): Promise<string> {
  const dir = `${FileSystem.documentDirectory}exports/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  return `${dir}${prefix}-${Crypto.randomUUID().slice(0, 8)}.${ext}`;
}
