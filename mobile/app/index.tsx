import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { PremiumLoginScreen } from '../src/presentation/components/PremiumLoginScreen';
import { useAuth } from '../src/presentation/hooks/useAuth';

export default function Index() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    );
  }

  if (session?.role === 'admin') {
    return <Redirect href="/(admin)/(tabs)/dashboard" />;
  }

  if (session?.role === 'user') {
    return <Redirect href="/(user)/onboarding" />;
  }

  return <PremiumLoginScreen />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
});
