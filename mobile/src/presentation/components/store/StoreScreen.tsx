import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../../shared/constants';

interface StoreScreenProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  headerRight?: ReactNode;
  contentStyle?: ViewStyle;
}

export function StoreScreen({ title, subtitle, children, headerRight, contentStyle }: StoreScreenProps) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {(title || subtitle) && (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
          {headerRight}
        </View>
      )}
      <ScrollView
        contentContainerStyle={[styles.scroll, contentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

interface StoreHeroProps {
  badge?: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}

export function StoreHero({ badge, title, subtitle, children }: StoreHeroProps) {
  return (
    <View style={styles.hero}>
      {badge && (
        <View style={styles.badge}>
          <Ionicons name="sparkles" size={12} color="#FFD60A" />
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
      <Text style={styles.heroTitle}>{title}</Text>
      <Text style={styles.heroSubtitle}>{subtitle}</Text>
      {children}
    </View>
  );
}

interface StoreProductCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  tag?: string;
  onPress?: () => void;
}

export function StoreProductCard({ icon, title, subtitle, tag, onPress }: StoreProductCardProps) {
  return (
    <View style={styles.productCard}>
      <View style={styles.productIconWrap}>
        <Ionicons name={icon} size={28} color={COLORS.dark.storeBlue} />
      </View>
      <View style={styles.productContent}>
        {tag && <Text style={styles.productTag}>{tag}</Text>}
        <Text style={styles.productTitle}>{title}</Text>
        <Text style={styles.productSubtitle}>{subtitle}</Text>
      </View>
      {onPress && <Ionicons name="chevron-forward" size={18} color={COLORS.dark.textMuted} />}
    </View>
  );
}

interface StoreFeatureTileProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}

export function StoreFeatureTile({ icon, label }: StoreFeatureTileProps) {
  return (
    <View style={styles.featureTile}>
      <Ionicons name={icon} size={22} color={COLORS.dark.text} />
      <Text style={styles.featureLabel}>{label}</Text>
    </View>
  );
}

export function StoreSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.dark.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.dark.textSecondary,
    marginTop: 4,
  },
  scroll: {
    padding: 20,
    paddingBottom: 48,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
    paddingTop: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 214, 10, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFD60A',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.dark.text,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 17,
    color: COLORS.dark.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 24,
    paddingHorizontal: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.dark.text,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    gap: 14,
  },
  productIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.dark.cardElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productContent: {
    flex: 1,
  },
  productTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.dark.storeBlue,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  productTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.dark.text,
  },
  productSubtitle: {
    fontSize: 13,
    color: COLORS.dark.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  featureTile: {
    width: 100,
    backgroundColor: COLORS.dark.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    gap: 8,
  },
  featureLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.dark.textSecondary,
    textAlign: 'center',
  },
});
