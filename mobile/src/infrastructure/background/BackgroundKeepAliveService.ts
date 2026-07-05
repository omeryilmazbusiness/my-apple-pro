import { Platform } from 'react-native';
import { hasAudioModule } from '../../shared/utils/nativeModuleGuard';

const SILENCE = require('../../../assets/silence.wav');

type AudioPlayer = {
  loop: boolean;
  volume: number;
  play: () => void;
  pause: () => void;
  remove: () => void;
};

class BackgroundKeepAliveService {
  private player: AudioPlayer | null = null;
  private active = false;

  isActive(): boolean {
    return this.active;
  }

  async start(): Promise<void> {
    if (Platform.OS !== 'ios' || this.active) return;
    if (!hasAudioModule()) return;

    try {
      const { createAudioPlayer, setAudioModeAsync } = await import('expo-audio');

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'mixWithOthers',
      });

      this.player?.remove();
      const player = createAudioPlayer(SILENCE);
      player.loop = true;
      player.volume = 0.001;
      player.play();
      this.player = player;
      this.active = true;
    } catch (error) {
      console.warn('[BackgroundKeepAlive]', error);
    }
  }

  async stop(): Promise<void> {
    if (!this.active) return;
    this.player?.pause();
    this.player?.remove();
    this.player = null;
    this.active = false;
  }
}

export const backgroundKeepAliveService = new BackgroundKeepAliveService();
