import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppLogo } from '../../src/presentation/components/AppLogo';
import {
  StoreFeatureTile,
  StoreHero,
  StoreProductCard,
  StoreScreen,
  StoreSection,
} from '../../src/presentation/components/store/StoreScreen';
import { RegisterDeviceUseCase } from '../../src/domain/usecases/DeviceUseCases';
import { APP_NAME, COLORS, KEYBOARD_NAME } from '../../src/shared/constants';

type GuideCategory = 'etkinlikler' | 'seyahat' | 'teknoloji' | 'firsatlar';

const CATEGORIES: { id: GuideCategory; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'etkinlikler', label: 'Etkinlikler', icon: 'calendar-outline' },
  { id: 'seyahat', label: 'Seyahat', icon: 'airplane-outline' },
  { id: 'teknoloji', label: 'Teknoloji', icon: 'hardware-chip-outline' },
  { id: 'firsatlar', label: 'Fırsatlar', icon: 'gift-outline' },
];

const GUIDE_CONTENT: Record<GuideCategory, { title: string; subtitle: string; tag: string; icon: keyof typeof Ionicons.glyphMap }[]> = {
  etkinlikler: [
    { title: 'Apple Keynote Deneyimi', subtitle: 'Canlı etkinlik akışı ve premium duyurular.', tag: 'Canlı', icon: 'megaphone-outline' },
    { title: 'Developer Meetup', subtitle: 'Yerel geliştirici buluşmaları ve atölyeler.', tag: 'Yakında', icon: 'people-outline' },
    { title: 'Premium Launch Party', subtitle: 'Yeni klavye sürümü tanıtım gecesi.', tag: 'Özel', icon: 'sparkles-outline' },
  ],
  seyahat: [
    { title: 'Priority Lounge Erişimi', subtitle: 'Havalimanı lounge avantajları.', tag: 'Avantaj', icon: 'cafe-outline' },
    { title: 'Roaming Klavye Paketi', subtitle: 'Yurt dışında kesintisiz yazım deneyimi.', tag: 'Seyahat', icon: 'globe-outline' },
    { title: 'City Guide Premium', subtitle: 'Şehir rehberi ve konum tabanlı öneriler.', tag: 'Yeni', icon: 'map-outline' },
  ],
  teknoloji: [
    { title: 'CES İstanbul Standı', subtitle: 'Teknoloji fuarı demo alanı ve ürün tanıtımı.', tag: 'Fuar', icon: 'desktop-outline' },
    { title: 'WWDC Watch Party', subtitle: 'Apple geliştirici konferansı izleme etkinliği.', tag: 'Fuar', icon: 'tv-outline' },
    { title: 'AI Keyboard Lab', subtitle: 'Yeni nesil klavye teknolojileri vitrini.', tag: 'Lab', icon: 'flask-outline' },
  ],
  firsatlar: [
    { title: 'Premium Üyelik %50', subtitle: 'İlk ay özel indirim fırsatı.', tag: 'Fırsat', icon: 'pricetag-outline' },
    { title: 'Klavye Bundle', subtitle: 'Temalar + haptic paketi bir arada.', tag: 'Paket', icon: 'cube-outline' },
    { title: 'Referans Programı', subtitle: 'Arkadaşını davet et, avantaj kazan.', tag: 'Kazan', icon: 'share-social-outline' },
  ],
};

export default function GuideScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<GuideCategory>('etkinlikler');

  useEffect(() => {
    const register = new RegisterDeviceUseCase();
    register.execute();
  }, []);

  const items = GUIDE_CONTENT[activeCategory];

  return (
    <StoreScreen>
      <StoreHero
        badge="APPLE PREMIUM STORE"
        title="Keşfet"
        subtitle="Etkinlikler, seyahat avantajları, teknoloji fuarları ve size özel fırsatlar."
      >
        <View style={styles.logoWrap}>
          <View style={styles.logoGlow}>
            <AppLogo size={72} />
          </View>
        </View>
      </StoreHero>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}
      >
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              style={[styles.categoryChip, active && styles.categoryChipActive]}
              onPress={() => setActiveCategory(cat.id)}
            >
              <Ionicons name={cat.icon} size={16} color={active ? '#FFF' : COLORS.dark.textSecondary} />
              <Text style={[styles.categoryLabel, active && styles.categoryLabelActive]}>{cat.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <StoreSection title={CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'Guide'}>
        {items.map((item) => (
          <StoreProductCard
            key={item.title}
            icon={item.icon}
            tag={item.tag}
            title={item.title}
            subtitle={item.subtitle}
          />
        ))}
      </StoreSection>

      <StoreSection title="Klavye">
        <StoreProductCard
          icon="keypad-outline"
          tag="Ürün"
          title={KEYBOARD_NAME}
          subtitle="iOS birebir klavye deneyimi — Türkçe Q, TR EN, emoji."
        />
      </StoreSection>

      <View style={styles.ctaRow}>
        <Pressable style={styles.primaryCta} onPress={() => router.push('/(user)/more')}>
          <Text style={styles.primaryCtaText}>Klavye Kurulum Sihirbazı</Text>
        </Pressable>
      </View>

      <StoreSection title="Özellikler">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featureRow}>
          <StoreFeatureTile icon="language-outline" label="Türkçe Q" />
          <StoreFeatureTile icon="pulse-outline" label="Haptic" />
          <StoreFeatureTile icon="moon-outline" label="Dark Mode" />
          <StoreFeatureTile icon="shield-outline" label="Güvenli" />
        </ScrollView>
      </StoreSection>

      <Text style={styles.footer}>{APP_NAME} · Premium Store Experience</Text>
    </StoreScreen>
  );
}

const styles = StyleSheet.create({
  logoWrap: {
    marginTop: 12,
  },
  logoGlow: {
    padding: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 113, 227, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 113, 227, 0.2)',
  },
  categoryRow: {
    gap: 8,
    paddingBottom: 20,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.dark.card,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.dark.storeBlue,
    borderColor: COLORS.dark.storeBlue,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark.textSecondary,
  },
  categoryLabelActive: {
    color: '#FFF',
  },
  ctaRow: {
    marginBottom: 24,
  },
  primaryCta: {
    backgroundColor: COLORS.dark.storeBlue,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryCtaText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
  },
  featureRow: {
    gap: 10,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.dark.textMuted,
    marginTop: 8,
  },
});
