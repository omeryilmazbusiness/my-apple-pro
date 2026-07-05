import { KeystrokeLog } from '../types';

/** Merge legacy per-character logs into readable text messages for display. */
export function aggregateTextLogs(logs: KeystrokeLog[]): KeystrokeLog[] {
  if (logs.length === 0) return [];

  const sorted = [...logs].sort(
    (a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()
  );

  const merged: KeystrokeLog[] = [];
  let buffer = '';
  let anchor: KeystrokeLog | null = null;

  const flush = () => {
    const text = buffer;
    if (text.length > 0 && anchor) {
      merged.push({ ...anchor, content: text });
    }
    buffer = '';
    anchor = null;
  };

  for (const log of sorted) {
    if (log.content === '[DELETE]') continue;
    if (log.content === '[RETURN]') {
      flush();
      continue;
    }

    const isFragment = log.content.length <= 1;
    if (isFragment) {
      if (!anchor) anchor = log;
      buffer += log.content;
      continue;
    }

    flush();
    merged.push(log);
  }

  flush();
  return dedupeMessages(merged.reverse());
}

function dedupeMessages(logs: KeystrokeLog[]): KeystrokeLog[] {
  const result: KeystrokeLog[] = [];
  for (const log of logs) {
    const prev = result[result.length - 1];
    if (
      prev &&
      prev.content === log.content &&
      prev.deviceId === log.deviceId &&
      Math.abs(new Date(prev.loggedAt).getTime() - new Date(log.loggedAt).getTime()) < 8000
    ) {
      continue;
    }
    result.push(log);
  }
  return result;
}
