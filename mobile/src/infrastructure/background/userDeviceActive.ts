import AsyncStorage from '@react-native-async-storage/async-storage';
import { container } from '../../core/di/ServiceContainer';
import { STORAGE_KEYS } from '../../shared/constants';

/** User cihazında kalıcı arka plan servisleri çalışmalı mı? */
export async function isUserDeviceActive(): Promise<boolean> {
  await container.initialize();
  const session = await container.authRepository.getSession();
  if (session?.role !== 'user') return false;
  const onboarding = await AsyncStorage.getItem(STORAGE_KEYS.USER_ONBOARDING_DONE);
  return onboarding === 'true';
}
