import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../shared/constants';
import { DeviceInfo } from '../../shared/types';
import { AppleCard } from './AppleCard';

interface DeviceInfoCardProps {
  device: DeviceInfo;
  dark?: boolean;
  onOpenMaps?: () => void;
}

export function DeviceInfoCard({ device, dark, onOpenMaps }: DeviceInfoCardProps) {
  return (
    <AppleCard title="Cihaz Bilgileri" dark={dark}>
      <InfoRow icon="phone-portrait-outline" label="Cihaz" value={device.deviceName} dark={dark} />
      <InfoRow icon="hardware-chip-outline" label="Model" value={device.deviceModel} dark={dark} />
      <InfoRow icon="logo-apple" label="OS" value={device.osVersion} dark={dark} />
      <InfoRow icon="globe-outline" label="IP" value={device.ipAddress} dark={dark} />
      {device.address ? (
        <InfoRow icon="location-outline" label="Adres" value={device.address} dark={dark} multiline />
      ) : device.latitude !== null && device.longitude !== null ? (
        <InfoRow
          icon="location-outline"
          label="Konum"
          value={`${device.latitude.toFixed(5)}, ${device.longitude.toFixed(5)}`}
          dark={dark}
        />
      ) : null}
      <InfoRow
        icon="time-outline"
        label="Son Görülme"
        value={new Date(device.lastSeen).toLocaleString('tr-TR')}
        dark={dark}
      />
      {onOpenMaps && device.latitude !== null && device.longitude !== null && (
        <Pressable style={styles.mapsLink} onPress={onOpenMaps}>
          <Ionicons name="map-outline" size={18} color={COLORS.apple.primary} />
          <Text style={styles.mapsLinkText}>Google Haritalar'da Aç</Text>
        </Pressable>
      )}
    </AppleCard>
  );
}

interface DeviceListItemProps {
  device: DeviceInfo;
  logCount: number;
  onPress: () => void;
}

export function DeviceListItem({ device, logCount, onPress }: DeviceListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.listItem, pressed && styles.listItemPressed]}
    >
      <View style={styles.listIconWrap}>
        <Ionicons name="phone-portrait" size={24} color={COLORS.apple.primary} />
      </View>
      <View style={styles.listContent}>
        <Text style={styles.listTitle} numberOfLines={1}>{device.deviceName}</Text>
        <Text style={styles.listSubtitle} numberOfLines={1}>
          {device.deviceModel} · {device.osVersion}
        </Text>
        <Text style={styles.listMeta} numberOfLines={1}>
          {device.address ?? `IP ${device.ipAddress}`} · {logCount} mesaj
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.apple.secondary} />
    </Pressable>
  );
}

function InfoRow({ icon, label, value, dark, multiline }: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  dark?: boolean;
  multiline?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={COLORS.apple.primary} style={styles.icon} />
      <Text style={[styles.label, dark && styles.labelDark]}>{label}</Text>
      <Text
        style={[styles.value, dark && styles.valueDark, multiline && styles.valueMultiline]}
        numberOfLines={multiline ? 3 : 1}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.apple.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  listItemPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  listIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.apple.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  listContent: {
    flex: 1,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.apple.text,
  },
  listSubtitle: {
    fontSize: 13,
    color: COLORS.apple.secondary,
    marginTop: 2,
  },
  listMeta: {
    fontSize: 12,
    color: COLORS.apple.primary,
    marginTop: 4,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  icon: {
    width: 24,
    marginRight: 8,
  },
  label: {
    width: 80,
    fontSize: 14,
    color: COLORS.apple.secondary,
  },
  labelDark: {
    color: COLORS.dark.textSecondary,
  },
  value: {
    flex: 1,
    fontSize: 14,
    color: COLORS.apple.text,
    fontWeight: '500',
    textAlign: 'right',
  },
  valueMultiline: {
    textAlign: 'left',
    lineHeight: 20,
  },
  valueDark: {
    color: COLORS.dark.text,
  },
  mapsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.apple.separator,
  },
  mapsLinkText: {
    fontSize: 15,
    color: COLORS.apple.primary,
    fontWeight: '600',
  },
});
