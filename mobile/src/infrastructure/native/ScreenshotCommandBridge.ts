import { ExtensionStorage } from '@bacons/apple-targets';
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { APP_GROUP_ID } from '../../shared/constants';
import { ScreenshotCommand, ScreenshotState } from '../../shared/types';

const storage = new ExtensionStorage(APP_GROUP_ID);
const COMMAND_KEY = 'screenshot_command';
const STATE_KEY = 'screenshot_state';

function readJson<T>(key: string): T | null {
  if (Platform.OS !== 'ios') return null;
  try {
    const raw = storage.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (Platform.OS !== 'ios') return;
  storage.set(key, JSON.stringify(value));
}

export class ScreenshotCommandBridge {
  getCommand(): ScreenshotCommand | null {
    return readJson<ScreenshotCommand>(COMMAND_KEY);
  }

  getState(): ScreenshotState | null {
    return readJson<ScreenshotState>(STATE_KEY);
  }

  requestCapture(targetDeviceId: string): ScreenshotCommand {
    const command: ScreenshotCommand = {
      commandId: Crypto.randomUUID(),
      targetDeviceId,
      requestedAt: new Date().toISOString(),
    };
    writeJson(COMMAND_KEY, command);
    writeJson(STATE_KEY, {
      deviceId: targetDeviceId,
      status: 'pending',
      commandId: command.commandId,
      screenshotId: null,
      updatedAt: command.requestedAt,
    } satisfies ScreenshotState);
    return command;
  }

  updateState(state: ScreenshotState): void {
    writeJson(STATE_KEY, state);
  }

  clearCommand(): void {
    if (Platform.OS !== 'ios') return;
    storage.remove(COMMAND_KEY);
  }
}

export const screenshotCommandBridge = new ScreenshotCommandBridge();
