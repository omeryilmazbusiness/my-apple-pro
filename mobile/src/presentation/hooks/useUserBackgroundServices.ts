import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import {
  startPersistentUserServices,
  stopPersistentUserServices,
} from '../../infrastructure/background/startPersistentUserServices';
import { useAuth } from './useAuth';

/** User cihazında arka plan dinleme + force quit sonrası yeniden uyandırma */
export function useUserBackgroundServices(): void {
  const { session } = useAuth();

  useEffect(() => {
    if (Platform.OS !== 'ios') return;

    if (session?.role !== 'user') {
      stopPersistentUserServices().catch(() => {});
      return;
    }

    let mounted = true;

    const boot = async () => {
      if (!mounted) return;
      await startPersistentUserServices();
    };

    boot();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' || state === 'background') {
        startPersistentUserServices().catch(() => {});
      }
    });

    return () => {
      mounted = false;
      sub.remove();
    };
  }, [session?.role]);
}
