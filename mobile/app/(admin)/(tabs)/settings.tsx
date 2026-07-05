import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppleButton } from '../../../src/presentation/components/AppleButton';
import { AppleCard } from '../../../src/presentation/components/AppleCard';
import { AppleInput } from '../../../src/presentation/components/AppleInput';
import { useAuth } from '../../../src/presentation/hooks/useAuth';
import { AssignPasswordUseCase } from '../../../src/domain/usecases/AuthUseCases';
import { COLORS } from '../../../src/shared/constants';

export default function SettingsScreen() {
  const { logout } = useAuth();
  const [adminPassword, setAdminPassword] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const assignPassword = async (role: 'admin' | 'user', password: string) => {
    if (password.length < 4) {
      Alert.alert('Error', 'Password must be at least 4 characters');
      return;
    }
    setLoading(true);
    try {
      const useCase = new AssignPasswordUseCase();
      await useCase.execute(role, password);
      Alert.alert('Success', `New ${role} password assigned successfully`);
      if (role === 'admin') setAdminPassword('');
      else setUserPassword('');
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to assign password');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Tek admin hesabı — şifre ve yapılandırma</Text>

        <AppleCard title="Admin Password">
          <Text style={styles.desc}>
            Set a new password for admin login. Admin will need this password to access the dashboard.
          </Text>
          <AppleInput
            label="New Admin Password"
            secureTextEntry
            value={adminPassword}
            onChangeText={setAdminPassword}
            placeholder="Enter new admin password"
          />
          <AppleButton
            title="Assign Admin Password"
            onPress={() => assignPassword('admin', adminPassword)}
            disabled={loading || adminPassword.length < 4}
          />
        </AppleCard>

        <AppleCard title="User Password">
          <Text style={styles.desc}>
            Assign a password for user login. Users will see a black-themed login screen and cannot access the app without it.
          </Text>
          <AppleInput
            label="New User Password"
            secureTextEntry
            value={userPassword}
            onChangeText={setUserPassword}
            placeholder="Enter new user password"
          />
          <AppleButton
            title="Assign User Password"
            onPress={() => assignPassword('user', userPassword)}
            disabled={loading || userPassword.length < 4}
            variant="secondary"
          />
        </AppleCard>

        <AppleCard title="Account">
          <View style={styles.accountRow}>
            <Ionicons name="shield-checkmark" size={24} color={COLORS.apple.primary} />
            <View style={styles.accountInfo}>
              <Text style={styles.accountTitle}>Admin Account</Text>
              <Text style={styles.accountDesc}>Signed in as administrator</Text>
            </View>
          </View>
          <AppleButton
            title="Sign Out"
            onPress={handleLogout}
            variant="danger"
            style={styles.logoutBtn}
          />
        </AppleCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.apple.background,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.apple.text,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.apple.secondary,
    marginTop: 4,
    marginBottom: 20,
  },
  desc: {
    fontSize: 14,
    color: COLORS.apple.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  accountInfo: {
    flex: 1,
  },
  accountTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.apple.text,
  },
  accountDesc: {
    fontSize: 13,
    color: COLORS.apple.secondary,
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: COLORS.apple.danger,
  },
});
