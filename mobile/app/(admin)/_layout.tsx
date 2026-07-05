import { Stack } from 'expo-router';
import { COLORS } from '../../src/shared/constants';
import { AuthGate } from '../../src/presentation/hooks/useAuthGuard';

export default function AdminLayout() {
  return (
    <AuthGate requiredRole="admin">
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.apple.card },
          headerTintColor: COLORS.apple.primary,
          headerTitleStyle: { fontWeight: '600', color: COLORS.apple.text },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="device/[id]"
          options={{
            title: 'Klavye Logları',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </AuthGate>
  );
}
