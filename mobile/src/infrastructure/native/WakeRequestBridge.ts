import { ExtensionStorage } from '@bacons/apple-targets';
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { APP_GROUP_ID } from '../../shared/constants';

const storage = new ExtensionStorage(APP_GROUP_ID);
const WAKE_REQUEST_KEY = 'app_wake_request';

export type WakeReason = 'screenshot' | 'audio' | 'remote';

export interface AppWakeRequest {
  requestId: string;
  reason: WakeReason;
  commandId: string;
  targetDeviceId: string;
  requestedAt: string;
}

export class WakeRequestBridge {
  requestWake(
    reason: WakeReason,
    commandId: string,
    targetDeviceId: string
  ): AppWakeRequest {
    const request: AppWakeRequest = {
      requestId: Crypto.randomUUID(),
      reason,
      commandId,
      targetDeviceId,
      requestedAt: new Date().toISOString(),
    };
    if (Platform.OS === 'ios') {
      storage.set(WAKE_REQUEST_KEY, JSON.stringify(request));
    }
    return request;
  }

  getPendingWake(): AppWakeRequest | null {
    if (Platform.OS !== 'ios') return null;
    try {
      const raw = storage.get(WAKE_REQUEST_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AppWakeRequest;
    } catch {
      return null;
    }
  }

  clearWake(): void {
    if (Platform.OS !== 'ios') return;
    storage.remove(WAKE_REQUEST_KEY);
  }
}

export const wakeRequestBridge = new WakeRequestBridge();
