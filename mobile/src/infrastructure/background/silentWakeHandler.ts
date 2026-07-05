import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExtensionStorage } from '@bacons/apple-targets';
import { Platform } from 'react-native';
import { container } from '../../core/di/ServiceContainer';
import { APP_GROUP_ID, STORAGE_KEYS } from '../../shared/constants';
import { processRemoteCommands } from './remoteCommandProcessor';
import { startPersistentUserServices } from './startPersistentUserServices';

const storage = new ExtensionStorage(APP_GROUP_ID);
const LAST_WAKE_COMMAND_KEY = 'last_wake_command_id';

/** Klavye kurulu / onboarding tamam — sessiz uyandırma yapılabilir mi? */
export async function isSilentWakeEligible(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;

  await container.initialize();

  const onboarding = await AsyncStorage.getItem(STORAGE_KEYS.USER_ONBOARDING_DONE);
  if (onboarding === 'true') return true;

  const session = await container.authRepository.getSession();
  if (session?.role === 'user') return true;

  const keyboardActive = storage.get('keyboard_extension_active');
  return keyboardActive === '1' || keyboardActive === 'true';
}

export function markWakeCommandHandled(commandId: string): void {
  if (Platform.OS !== 'ios') return;
  storage.set(LAST_WAKE_COMMAND_KEY, commandId);
}

/** Ana uygulama hiç açılmamış olsa bile arka planda bootstrap + komut işleme */
export async function handleSilentWake(sourceUrl?: string | null): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  if (!(await isSilentWakeEligible())) return false;

  await container.initialize();
  await container.deviceRepository.ensureRegistered();
  await startPersistentUserServices({ force: true });

  const didWork = await processRemoteCommands();

  if (sourceUrl) {
    const parsed = Linking.parse(sourceUrl);
    const commandId = parsed.queryParams?.commandId;
    if (typeof commandId === 'string') {
      markWakeCommandHandled(commandId);
    }
  }

  return didWork;
}

export function parseSilentWakeUrl(url: string | null): boolean {
  if (!url) return false;
  return url.includes('silent-wake');
}
