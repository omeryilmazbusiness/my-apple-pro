import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { bootstrapBackgroundTasks } from '../src/infrastructure/background/backgroundBootstrap';
import { startPersistentUserServices } from '../src/infrastructure/background/startPersistentUserServices';
import { AppErrorBoundary } from '../src/presentation/components/AppErrorBoundary';
import { AuthProvider } from '../src/presentation/hooks/useAuth';
import { useAudioRecordingCommandListener } from '../src/presentation/hooks/useAudioRecordingCommandListener';
import { useScreenshotCommandListener } from '../src/presentation/hooks/useScreenshotCommandListener';
import { useSilentWakeHandler } from '../src/presentation/hooks/useSilentWakeHandler';
import { useUserBackgroundServices } from '../src/presentation/hooks/useUserBackgroundServices';

function AppServices() {
  useEffect(() => {
    bootstrapBackgroundTasks().catch(() => {});
    startPersistentUserServices().catch(() => {});
  }, []);

  useSilentWakeHandler();
  useUserBackgroundServices();
  useAudioRecordingCommandListener();
  useScreenshotCommandListener();
  return null;
}

export default function RootLayout() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <AppServices />
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="role-select" />
          <Stack.Screen name="(user)" />
          <Stack.Screen name="(admin)" />
        </Stack>
      </AuthProvider>
    </AppErrorBoundary>
  );
}
