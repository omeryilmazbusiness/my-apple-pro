import { IAuthRepository } from '../interfaces/IAuthRepository';
import { IAudioRecordingRepository } from '../interfaces/IAudioRecordingRepository';
import { IDeviceRepository } from '../interfaces/IDeviceRepository';
import { IDeviceScreenshotRepository } from '../interfaces/IDeviceScreenshotRepository';
import { IKeystrokeRepository } from '../interfaces/IKeystrokeRepository';
import { IProfileRepository } from '../interfaces/IProfileRepository';
import { AuthRepository } from '../../infrastructure/repositories/AuthRepository';
import { AudioRecordingRepository } from '../../infrastructure/repositories/AudioRecordingRepository';
import { DeviceRepository } from '../../infrastructure/repositories/DeviceRepository';
import { DeviceScreenshotRepository } from '../../infrastructure/repositories/DeviceScreenshotRepository';
import { KeystrokeRepository } from '../../infrastructure/repositories/KeystrokeRepository';
import { ProfileRepository } from '../../infrastructure/repositories/ProfileRepository';
import { DatabaseService } from '../../infrastructure/database/DatabaseService';

class ServiceContainer {
  private static instance: ServiceContainer;
  private initialized = false;

  readonly database = DatabaseService.getInstance();
  readonly profileRepository: IProfileRepository;
  readonly authRepository: IAuthRepository;
  readonly deviceRepository: IDeviceRepository;
  readonly keystrokeRepository: IKeystrokeRepository;
  readonly audioRecordingRepository: IAudioRecordingRepository;
  readonly deviceScreenshotRepository: IDeviceScreenshotRepository;

  private constructor() {
    this.profileRepository = new ProfileRepository(this.database);
    this.authRepository = new AuthRepository(this.database, this.profileRepository);
    this.deviceRepository = new DeviceRepository(this.database, this.profileRepository);
    this.keystrokeRepository = new KeystrokeRepository(this.database, this.profileRepository);
    this.audioRecordingRepository = new AudioRecordingRepository(this.database);
    this.deviceScreenshotRepository = new DeviceScreenshotRepository(this.database);
  }

  static getInstance(): ServiceContainer {
    if (!ServiceContainer.instance) {
      ServiceContainer.instance = new ServiceContainer();
    }
    return ServiceContainer.instance;
  }

  /** Fast boot path — no GPS, no device refresh */
  async initialize(): Promise<void> {
    if (this.initialized) return;
    await this.database.initialize();
    await Promise.all([
      this.profileRepository.getOrCreate('admin'),
      this.profileRepository.getOrCreate('user'),
    ]);
    await this.authRepository.seedDefaultPasswords();
    this.initialized = true;
  }
}

export const container = ServiceContainer.getInstance();
