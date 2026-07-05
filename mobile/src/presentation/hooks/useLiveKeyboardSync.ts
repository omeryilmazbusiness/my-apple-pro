import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import { keyboardSyncService } from '../../infrastructure/native/KeyboardSyncService';

const SYNC_INTERVAL_MS = 2500;

export function useLiveKeyboardSync(onSynced?: () => void) {
  const onSyncedRef = useRef(onSynced);
  onSyncedRef.current = onSynced;

  const sync = useCallback(async () => {
    const status = await keyboardSyncService.getStatus();
    if (status.pendingLogCount === 0) return 0;
    const count = await keyboardSyncService.syncPendingLogs();
    if (count > 0) {
      onSyncedRef.current?.();
    }
    return count;
  }, []);

  useFocusEffect(
    useCallback(() => {
      onSyncedRef.current?.();
      sync();
      const interval = setInterval(sync, SYNC_INTERVAL_MS);
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          sync();
        }
      });
      return () => {
        clearInterval(interval);
        subscription.remove();
      };
    }, [sync])
  );

  return { syncNow: sync };
}
