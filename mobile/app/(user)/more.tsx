import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppLogo } from '../../src/presentation/components/AppLogo';
import { KeyboardSetupWizard } from '../../src/presentation/components/store/KeyboardSetupWizard';
import { StoreScreen, StoreSection } from '../../src/presentation/components/store/StoreScreen';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { APP_NAME, COLORS, KEYBOARD_NAME } from '../../src/shared/constants';

const SETTINGS_ITEMS = [
  { icon: 'document-text-outline' as const, title: 'Gizlilik Politikası', desc: 'Verileriniz nasıl işlenir' },
  { icon: 'help-circle-outline' as const, title: 'Yardım & Destek', desc: 'Sık sorulan sorular' },
  { icon: 'information-circle-outline' as const, title: 'Hakkında', desc: 'Sürüm 1.0.0' },
];

export default function MoreScreen() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <StoreScreen title="Ayarlar" subtitle="Klavye kurulumu ve uygulama tercihleri">
      <StoreSection title="Klavye Kurulum Sihirbazı">
        <KeyboardSetupWizard />
      </StoreSection>

      <View style={styles.profileCard}>
        <AppLogo size={52} />
        <View style={styles.profileText}>
          <Text style={styles.profileName}>{APP_NAME}</Text>
          <Text style={styles.profileSub}>{KEYBOARD_NAME}</Text>
        </View>
        <View style={styles.premiumPill}>
          <Text style={styles.premiumPillText}>Premium</Text>
        </View>
      </View>

      <StoreSection title="Genel">
        {SETTINGS_ITEMS.map((item) => (
          <Pressable key={item.title} style={styles.menuItem}>
            <View style={styles.menuIconWrap}>
              <Ionicons name={item.icon} size={20} color={COLORS.dark.storeBlue} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.dark.textMuted} />
          </Pressable>
        ))}
      </StoreSection>

      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.dark.danger} />
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </Pressable>
    </StoreScreen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    gap: 14,
  },
  profileText: {
    flex: 1,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.dark.text,
  },
  profileSub: {
    fontSize: 13,
    color: COLORS.dark.textSecondary,
    marginTop: 2,
  },
  premiumPill: {
    backgroundColor: 'rgba(255, 214, 10, 0.15)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  premiumPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFD60A',
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dark.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    gap: 12,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: COLORS.dark.cardElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.dark.text,
  },
  menuDesc: {
    fontSize: 12,
    color: COLORS.dark.textSecondary,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    padding: 16,
    backgroundColor: COLORS.dark.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 69, 58, 0.3)',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark.danger,
  },
});
