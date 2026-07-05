import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  hasAudioModule,
  hasLocationModule,
  hasNativeModule,
  loadMediaLibraryModule,
  loadNotificationsModule,
  NATIVE_MODULES,
} from '../../shared/utils/nativeModuleGuard';
import { STORAGE_KEYS } from '../../shared/constants';

export interface PermissionStepResult {
  key: string;
  label: string;
  granted: boolean;
}

export async function isUserOnboardingDone(): Promise<boolean> {
  const value = await AsyncStorage.getItem(STORAGE_KEYS.USER_ONBOARDING_DONE);
  return value === 'true';
}

export async function markUserOnboardingDone(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.USER_ONBOARDING_DONE, 'true');
}

export async function requestAllUserPermissions(): Promise<PermissionStepResult[]> {
  const results: PermissionStepResult[] = [];

  if (hasLocationModule()) {
    try {
      const Location = await import('expo-location');
      const fgLocation = await Location.requestForegroundPermissionsAsync();
      results.push({
        key: 'location_fg',
        label: 'Konum (Uygulama açıkken)',
        granted: fgLocation.status === 'granted',
      });

      if (fgLocation.status === 'granted') {
        const bgLocation = await Location.requestBackgroundPermissionsAsync();
        results.push({
          key: 'location_bg',
          label: 'Konum (Arka plan)',
          granted: bgLocation.status === 'granted',
        });
      } else {
        results.push({ key: 'location_bg', label: 'Konum (Arka plan)', granted: false });
      }
    } catch {
      results.push({ key: 'location_fg', label: 'Konum (Uygulama açıkken)', granted: false });
      results.push({ key: 'location_bg', label: 'Konum (Arka plan)', granted: false });
    }
  } else {
    results.push({ key: 'location_fg', label: 'Konum (Uygulama açıkken)', granted: false });
    results.push({ key: 'location_bg', label: 'Konum (Arka plan)', granted: false });
  }

  if (hasAudioModule()) {
    try {
      const { requestRecordingPermissionsAsync, setAudioModeAsync } = await import('expo-audio');
      const mic = await requestRecordingPermissionsAsync();
      results.push({
        key: 'microphone',
        label: 'Mikrofon',
        granted: mic.granted,
      });
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        shouldPlayInBackground: true,
      });
    } catch {
      results.push({ key: 'microphone', label: 'Mikrofon', granted: false });
    }
  } else {
    results.push({ key: 'microphone', label: 'Mikrofon', granted: false });
  }

  if (hasNativeModule(NATIVE_MODULES.MEDIA_LIBRARY)) {
    try {
      const MediaLibrary = await loadMediaLibraryModule();
      const photos = await MediaLibrary.requestPermissionsAsync();
      results.push({
        key: 'photos',
        label: 'Fotoğraflar',
        granted: photos.granted,
      });
    } catch {
      results.push({ key: 'photos', label: 'Fotoğraflar', granted: false });
    }
  } else {
    results.push({ key: 'photos', label: 'Fotoğraflar', granted: false });
  }

  if (hasNativeModule(NATIVE_MODULES.NOTIFICATIONS)) {
    try {
      const Notifications = await loadNotificationsModule();
      const notifications = await Notifications.requestPermissionsAsync();
      results.push({
        key: 'notifications',
        label: 'Bildirimler',
        granted: notifications.granted ?? notifications.status === 'granted',
      });
    } catch {
      results.push({ key: 'notifications', label: 'Bildirimler', granted: false });
    }
  } else {
    results.push({ key: 'notifications', label: 'Bildirimler', granted: false });
  }

  return results;
}
