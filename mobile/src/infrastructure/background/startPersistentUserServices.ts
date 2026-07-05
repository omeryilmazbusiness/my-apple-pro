import { Platform } from 'react-native';
import { RegisterDeviceUseCase } from '../../domain/usecases/DeviceUseCases';
import { backgroundKeepAliveService } from './BackgroundKeepAliveService';
import {
  bootstrapBackgroundTasks,
  registerLocationPersistenceTask,
  registerRemoteCommandsBackgroundTask,
  unregisterLocationPersistenceTask,
  unregisterRemoteCommandsBackgroundTask,
} from './backgroundBootstrap';
import { isSilentWakeEligible } from './silentWakeHandler';
import { isUserDeviceActive } from './userDeviceActive';
import { container } from '../../core/di/ServiceContainer';

/** Force quit sonrası bile iOS'un uygulamayı yeniden uyandırabilmesi için tüm kalıcı servisleri başlat. */
export async function startPersistentUserServices(options?: { force?: boolean }): Promise<void> {
  if (Platform.OS !== 'ios') return;

  const eligible = options?.force
    ? await isSilentWakeEligible()
    : await isUserDeviceActive();
  if (!eligible) return;

  await container.initialize();
  await bootstrapBackgroundTasks();
  await new RegisterDeviceUseCase().execute();
  await backgroundKeepAliveService.start();
  await registerLocationPersistenceTask();
  await registerRemoteCommandsBackgroundTask();
}

export async function stopPersistentUserServices(): Promise<void> {
  await backgroundKeepAliveService.stop();
  await unregisterLocationPersistenceTask();
  await unregisterRemoteCommandsBackgroundTask();
}
