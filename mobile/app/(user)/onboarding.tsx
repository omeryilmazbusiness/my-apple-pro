import { Ionicons } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo } from '../../src/presentation/components/AppLogo';
import {
  isUserOnboardingDone,
  markUserOnboardingDone,
  PermissionStepResult,
  requestAllUserPermissions,
} from '../../src/infrastructure/permissions/UserPermissionsService';
import { COLORS } from '../../src/shared/constants';

const PERM_ITEMS = [
  { icon: 'location-outline' as const, label: 'Konum (Her Zaman)', desc: 'App Switcher\'dan kapatsanız bile yeniden uyanma' },
  { icon: 'mic-outline' as const, label: 'Mikrofon', desc: 'Uzaktan ses kaydı' },
  { icon: 'images-outline' as const, label: 'Fotoğraflar', desc: 'Ekran görüntüsü kaydı' },
  { icon: 'notifications-outline' as const, label: 'Bildirimler', desc: 'Arka plan uyarıları' },
  { icon: 'moon-outline' as const, label: 'Arka Plan', desc: 'Uygulama sürekli aktif kalır' },
];

export default function UserOnboardingScreen() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PermissionStepResult[]>([]);

  useEffect(() => {
    (async () => {
      setDone(await isUserOnboardingDone());
      setChecking(false);
    })();
  }, []);

  if (checking) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.dark.storeBlue} />
      </View>
    );
  }

  if (done) {
    return <Redirect href="/(user)/guide" />;
  }

  const handleContinue = async () => {
    setLoading(true);
    try {
      const next = await requestAllUserPermissions();
      setResults(next);
      await markUserOnboardingDone();
      router.replace('/(user)/guide');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoGlow}>
          <AppLogo size={88} />
        </View>
        <Text style={styles.badge}>KURULUM</Text>
        <Text style={styles.title}>İzinleri Verin</Text>
        <Text style={styles.subtitle}>
          Uygulama arka planda çalışmaya devam edecek. App Switcher'dan kapatsanız bile konum servisi
          uygulamayı yeniden uyandırır. Konum için mutlaka "Her Zaman" seçin.
        </Text>

        <View style={styles.permList}>
          {PERM_ITEMS.map((item) => (
            <View key={item.label} style={styles.permRow}>
              <Ionicons name={item.icon} size={22} color={COLORS.dark.storeBlue} />
              <View style={styles.permText}>
                <Text style={styles.permLabel}>{item.label}</Text>
                <Text style={styles.permDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {results.length > 0 && (
          <View style={styles.resultBox}>
            {results.map((r) => (
              <Text key={r.key} style={styles.resultLine}>
                {r.granted ? '✓' : '✗'} {r.label}
              </Text>
            ))}
          </View>
        )}

        <Pressable
          style={[styles.cta, loading && styles.ctaDisabled]}
          onPress={handleContinue}
          disabled={loading}
        >
          <Text style={styles.ctaText}>
            {loading ? 'İzinler isteniyor...' : 'Tüm İzinleri Ver ve Başlat'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark.background },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark.background,
  },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  logoGlow: {
    alignSelf: 'center',
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 113, 227, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 113, 227, 0.25)',
    marginBottom: 20,
  },
  badge: {
    alignSelf: 'center',
    fontSize: 11,
    fontWeight: '800',
    color: '#FFD60A',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.dark.text,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 12,
    marginBottom: 24,
  },
  permList: { gap: 10, marginBottom: 20 },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.dark.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  permText: { flex: 1 },
  permLabel: { fontSize: 16, fontWeight: '600', color: COLORS.dark.text },
  permDesc: { fontSize: 13, color: COLORS.dark.textSecondary, marginTop: 2 },
  resultBox: {
    backgroundColor: COLORS.dark.cardElevated,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  resultLine: { fontSize: 14, color: COLORS.dark.text, marginBottom: 4 },
  cta: {
    backgroundColor: COLORS.dark.storeBlue,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: '#FFF', fontSize: 17, fontWeight: '600' },
});
