import { ExtensionStorage } from '@bacons/apple-targets';
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { APP_GROUP_ID } from '../../shared/constants';
import { AudioRecordingCommand, AudioRecordingState } from '../../shared/types';

const storage = new ExtensionStorage(APP_GROUP_ID);
const COMMAND_KEY = 'audio_recording_command';
const STATE_KEY = 'audio_recording_state';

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

export class AudioCommandBridge {
  getCommand(): AudioRecordingCommand | null {
    return readJson<AudioRecordingCommand>(COMMAND_KEY);
  }

  getState(): AudioRecordingState | null {
    return readJson<AudioRecordingState>(STATE_KEY);
  }

  requestStart(targetDeviceId: string): AudioRecordingCommand {
    const command: AudioRecordingCommand = {
      commandId: Crypto.randomUUID(),
      targetDeviceId,
      action: 'start',
      requestedAt: new Date().toISOString(),
    };
    writeJson(COMMAND_KEY, command);
    writeJson(STATE_KEY, {
      deviceId: targetDeviceId,
      status: 'idle',
      commandId: command.commandId,
      recordingId: null,
      startedAt: null,
      updatedAt: command.requestedAt,
    } satisfies AudioRecordingState);
    return command;
  }

  requestStop(targetDeviceId: string): AudioRecordingCommand {
    const command: AudioRecordingCommand = {
      commandId: Crypto.randomUUID(),
      targetDeviceId,
      action: 'stop',
      requestedAt: new Date().toISOString(),
    };
    writeJson(COMMAND_KEY, command);
    return command;
  }

  updateState(state: AudioRecordingState): void {
    writeJson(STATE_KEY, state);
  }

  clearCommand(): void {
    if (Platform.OS !== 'ios') return;
    storage.remove(COMMAND_KEY);
  }
}

export const audioCommandBridge = new AudioCommandBridge();
