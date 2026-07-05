import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../src/shared/constants';
import { AuthGate } from '../../src/presentation/hooks/useAuthGuard';

export default function UserLayout() {
  return (
    <AuthGate requiredRole="user">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: COLORS.dark.storeBlue,
          tabBarInactiveTintColor: COLORS.dark.textSecondary,
          tabBarStyle: {
            backgroundColor: '#0A0A0A',
            borderTopColor: COLORS.dark.border,
            borderTopWidth: 0.5,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="guide"
          options={{
            title: 'Mağaza',
            tabBarIcon: ({ color, size }) => <Ionicons name="bag-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            title: 'Ayarlar',
            tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen name="onboarding" options={{ href: null }} />
        <Tabs.Screen name="keyboard-setup" options={{ href: null }} />
        <Tabs.Screen name="login" options={{ href: null }} />
      </Tabs>
    </AuthGate>
  );
}
