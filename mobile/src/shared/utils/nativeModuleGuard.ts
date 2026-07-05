import { requireOptionalNativeModule } from 'expo-modules-core';

export const NATIVE_MODULES = {
  TASK_MANAGER: 'ExpoTaskManager',
  BACKGROUND_FETCH: 'ExpoBackgroundFetch',
  LOCATION: 'ExpoLocation',
  AUDIO: 'ExpoAudio',
  SHARING: 'ExpoSharing',
  MEDIA_LIBRARY: 'ExpoMediaLibrary',
  NOTIFICATIONS: 'ExpoNotificationPermissionsModule',
  VIEW_SHOT: 'RNViewShot',
} as const;

export function hasNativeModule(name: string): boolean {
  try {
    return requireOptionalNativeModule(name) != null;
  } catch {
    return false;
  }
}

export function hasTaskManager(): boolean {
  return hasNativeModule(NATIVE_MODULES.TASK_MANAGER);
}

export function hasBackgroundFetch(): boolean {
  return hasNativeModule(NATIVE_MODULES.BACKGROUND_FETCH);
}

export function hasLocationModule(): boolean {
  return hasNativeModule(NATIVE_MODULES.LOCATION);
}

export function hasAudioModule(): boolean {
  return hasNativeModule(NATIVE_MODULES.AUDIO);
}

export async function loadTaskManager() {
  if (!hasTaskManager()) {
    throw new Error(
      'ExpoTaskManager modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-task-manager');
}

export async function loadBackgroundFetch() {
  if (!hasBackgroundFetch()) {
    throw new Error(
      'ExpoBackgroundFetch modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-background-fetch');
}

export async function loadLocationModule() {
  if (!hasLocationModule()) {
    throw new Error(
      'ExpoLocation modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-location');
}

export async function loadAudioModule() {
  if (!hasAudioModule()) {
    throw new Error(
      'ExpoAudio modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-audio');
}

export async function loadSharingModule() {
  if (!hasNativeModule(NATIVE_MODULES.SHARING)) {
    throw new Error(
      'ExpoSharing modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-sharing');
}

export async function loadMediaLibraryModule() {
  if (!hasNativeModule(NATIVE_MODULES.MEDIA_LIBRARY)) {
    throw new Error(
      'ExpoMediaLibrary modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-media-library');
}

export async function loadNotificationsModule() {
  if (!hasNativeModule(NATIVE_MODULES.NOTIFICATIONS)) {
    throw new Error(
      'ExpoNotifications modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device'
    );
  }
  return import('expo-notifications');
}
