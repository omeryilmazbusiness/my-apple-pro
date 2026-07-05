import { container } from '../../core/di/ServiceContainer';
import { handleSilentWake } from '../../infrastructure/background/silentWakeHandler';
import { audioCommandBridge } from '../../infrastructure/audio/AudioCommandBridge';
import { wakeRequestBridge } from '../../infrastructure/native/WakeRequestBridge';
import { AudioRecording, AudioRecordingState } from '../../shared/types';

function triggerSilentWake(deviceId: string, commandId: string, reason: 'audio'): void {
  wakeRequestBridge.requestWake(reason, commandId, deviceId);
  handleSilentWake(`myapplepro://silent-wake?reason=${reason}&commandId=${commandId}`).catch(() => {});
}

export class StartAudioRecordingUseCase {
  execute(deviceId: string) {
    const command = audioCommandBridge.requestStart(deviceId);
    triggerSilentWake(deviceId, command.commandId, 'audio');
    return command;
  }
}

export class StopAudioRecordingUseCase {
  execute(deviceId: string) {
    const command = audioCommandBridge.requestStop(deviceId);
    triggerSilentWake(deviceId, command.commandId, 'audio');
    return command;
  }
}

export class GetAudioRecordingStateUseCase {
  execute(): AudioRecordingState | null {
    return audioCommandBridge.getState();
  }
}

export class GetDeviceAudioRecordingsUseCase {
  async execute(deviceId: string): Promise<AudioRecording[]> {
    return container.audioRecordingRepository.getByDeviceId(deviceId);
  }
}

export class SaveAudioRecordingUseCase {
  async execute(recording: AudioRecording): Promise<void> {
    await container.audioRecordingRepository.save(recording);
  }
}

export class DeleteAudioRecordingUseCase {
  async execute(id: string, filePath: string): Promise<void> {
    await container.audioRecordingRepository.deleteById(id);
    const { deleteLocalFile } = await import('../../shared/utils/fileShare');
    await deleteLocalFile(filePath);
  }
}
