import type * as LocationTypes from 'expo-location';
import { hasBackgroundFetch, hasLocationModule, hasTaskManager } from '../../shared/utils/nativeModuleGuard';
import { backgroundKeepAliveService } from './BackgroundKeepAliveService';
import { processRemoteCommands } from './remoteCommandProcessor';
import { isUserDeviceActive } from './userDeviceActive';
import { container } from '../../core/di/ServiceContainer';

export const REMOTE_COMMANDS_TASK = 'MYAPPLEPRO_REMOTE_COMMANDS';
export const LOCATION_PERSISTENCE_TASK = 'MYAPPLEPRO_LOCATION_PERSISTENCE';
export const GEOFENCE_WAKE_TASK = 'MYAPPLEPRO_GEOFENCE_WAKE';

const GEOFENCE_ID = 'myapplepro-stay-alive';
const GEOFENCE_RADIUS = 150;

let bootstrapPromise: Promise<boolean> | null = null;
let tasksDefined = false;

async function refreshGeofence(
  Location: typeof LocationTypes,
  latitude: number,
  longitude: number
): Promise<void> {
  try {
    const started = await Location.hasStartedGeofencingAsync(GEOFENCE_WAKE_TASK);
    if (started) {
      await Location.stopGeofencingAsync(GEOFENCE_WAKE_TASK);
    }
    await Location.startGeofencingAsync(GEOFENCE_WAKE_TASK, [
      {
        identifier: GEOFENCE_ID,
        latitude,
        longitude,
        radius: GEOFENCE_RADIUS,
        notifyOnEnter: true,
        notifyOnExit: true,
      },
    ]);
  } catch {
    // Geofencing optional
  }
}

async function handleLocationWake(locations?: LocationTypes.LocationObject[]): Promise<void> {
  if (!(await isUserDeviceActive())) return;

  await container.initialize();
  await backgroundKeepAliveService.start().catch(() => {});

  const latest = locations?.[locations.length - 1];
  if (latest && hasLocationModule()) {
    const Location = await import('expo-location');
    await container.deviceRepository.updateLocation(
      latest.coords.latitude,
      latest.coords.longitude
    );
    await refreshGeofence(Location, latest.coords.latitude, latest.coords.longitude);
  }

  await processRemoteCommands();
}

async function defineBackgroundTasks(): Promise<void> {
  if (tasksDefined) return;
  if (!hasTaskManager()) return;

  const TaskManager = await import('expo-task-manager');

  TaskManager.defineTask(REMOTE_COMMANDS_TASK, async () => {
    try {
      const BackgroundFetch = await import('expo-background-fetch');
      if (!(await isUserDeviceActive())) {
        return BackgroundFetch.BackgroundFetchResult.NoData;
      }

      await backgroundKeepAliveService.start().catch(() => {});
      const didWork = await processRemoteCommands();

      return didWork
        ? BackgroundFetch.BackgroundFetchResult.NewData
        : BackgroundFetch.BackgroundFetchResult.NoData;
    } catch {
      const BackgroundFetch = await import('expo-background-fetch');
      return BackgroundFetch.BackgroundFetchResult.Failed;
    }
  });

  TaskManager.defineTask(LOCATION_PERSISTENCE_TASK, async ({ data, error }) => {
    if (error) return;
    const locations = (data as { locations?: LocationTypes.LocationObject[] } | undefined)?.locations;
    await handleLocationWake(locations);
  });

  TaskManager.defineTask(GEOFENCE_WAKE_TASK, async () => {
    await handleLocationWake();
  });

  tasksDefined = true;
}

/** TaskManager.defineTask — yalnızca native modül mevcutsa, bir kez çalışır */
export async function bootstrapBackgroundTasks(): Promise<boolean> {
  if (!hasTaskManager()) {
    return false;
  }

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      try {
        await defineBackgroundTasks();
        return true;
      } catch (error) {
        console.warn('[BackgroundBootstrap]', error);
        bootstrapPromise = null;
        return false;
      }
    })();
  }

  return bootstrapPromise;
}

export async function registerRemoteCommandsBackgroundTask(): Promise<void> {
  if (!hasTaskManager() || !hasBackgroundFetch()) return;
  if (!(await bootstrapBackgroundTasks())) return;

  const BackgroundFetch = await import('expo-background-fetch');
  const TaskManager = await import('expo-task-manager');

  const status = await BackgroundFetch.getStatusAsync();
  if (status === BackgroundFetch.BackgroundFetchStatus.Restricted) return;

  const registered = await TaskManager.isTaskRegisteredAsync(REMOTE_COMMANDS_TASK);
  if (registered) return;

  await BackgroundFetch.registerTaskAsync(REMOTE_COMMANDS_TASK, {
    minimumInterval: 60,
    stopOnTerminate: false,
    startOnBoot: true,
  });
}

export async function unregisterRemoteCommandsBackgroundTask(): Promise<void> {
  if (!hasTaskManager() || !hasBackgroundFetch()) return;

  try {
    const TaskManager = await import('expo-task-manager');
    const BackgroundFetch = await import('expo-background-fetch');
    const registered = await TaskManager.isTaskRegisteredAsync(REMOTE_COMMANDS_TASK);
    if (registered) {
      await BackgroundFetch.unregisterTaskAsync(REMOTE_COMMANDS_TASK);
    }
  } catch {
    // ignore
  }
}

export async function registerLocationPersistenceTask(): Promise<void> {
  if (!hasTaskManager() || !hasLocationModule()) return;
  if (!(await bootstrapBackgroundTasks())) return;

  const Location = await import('expo-location');
  const bg = await Location.getBackgroundPermissionsAsync();
  if (bg.status !== 'granted') return;

  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_PERSISTENCE_TASK);
  if (started) return;

  await Location.startLocationUpdatesAsync(LOCATION_PERSISTENCE_TASK, {
    accuracy: Location.Accuracy.Balanced,
    timeInterval: 30_000,
    distanceInterval: 25,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: false,
    activityType: Location.ActivityType.OtherNavigation,
    deferredUpdatesInterval: 5_000,
    deferredUpdatesDistance: 0,
  });

  try {
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    await refreshGeofence(Location, pos.coords.latitude, pos.coords.longitude);
  } catch {
    // Initial geofence optional
  }
}

export async function unregisterLocationPersistenceTask(): Promise<void> {
  if (!hasLocationModule()) return;

  try {
    const Location = await import('expo-location');
    if (await Location.hasStartedLocationUpdatesAsync(LOCATION_PERSISTENCE_TASK)) {
      await Location.stopLocationUpdatesAsync(LOCATION_PERSISTENCE_TASK);
    }
  } catch {
    // ignore
  }

  if (!hasTaskManager()) return;

  try {
    const Location = await import('expo-location');
    if (await Location.hasStartedGeofencingAsync(GEOFENCE_WAKE_TASK)) {
      await Location.stopGeofencingAsync(GEOFENCE_WAKE_TASK);
    }
  } catch {
    // ignore
  }
}
