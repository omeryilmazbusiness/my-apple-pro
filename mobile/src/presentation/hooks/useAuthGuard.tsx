import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { UserRole } from '../../shared/types';
import { useAuth } from './useAuth';

interface AuthGateProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

/** Oturum yoksa login ekranına yönlendir — useEffect router.replace yerine Redirect kullanır */
export function AuthGate({ requiredRole, children }: AuthGateProps) {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!session?.isAuthenticated || session.role !== requiredRole) {
    return <Redirect href="/" />;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
});

/** @deprecated AuthGate kullanın */
export function useAuthGuard(requiredRole: UserRole): void {
  void requiredRole;
}
