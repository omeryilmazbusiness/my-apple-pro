import * as Linking from 'expo-linking';
import { useEffect } from 'react';
import {
  handleSilentWake,
  parseSilentWakeUrl,
} from '../../infrastructure/background/silentWakeHandler';

/** Klavye eklentisi veya admin panelinden gelen myapplepro://silent-wake URL'lerini işle */
export function useSilentWakeHandler(): void {
  useEffect(() => {
    const run = async (url: string | null) => {
      if (!parseSilentWakeUrl(url)) return;
      await handleSilentWake(url);
    };

    Linking.getInitialURL().then(run);
    const sub = Linking.addEventListener('url', ({ url }) => {
      run(url);
    });
    return () => sub.remove();
  }, []);
}
