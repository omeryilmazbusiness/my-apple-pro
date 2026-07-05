import type { LocationGeocodedAddress } from 'expo-location';
import { Linking, Platform } from 'react-native';
import { hasLocationModule, loadLocationModule } from '../../shared/utils/nativeModuleGuard';

export interface ResolvedAddress {
  formatted: string;
  latitude: number;
  longitude: number;
}

export function formatGeocodedAddress(result: LocationGeocodedAddress): string {
  const parts = [
    result.name,
    result.street,
    result.district,
    result.city,
    result.region,
    result.postalCode,
    result.country,
  ].filter(Boolean);
  return [...new Set(parts)].join(', ');
}

export async function resolveCurrentAddress(): Promise<ResolvedAddress> {
  if (!hasLocationModule()) {
    throw new Error('ExpoLocation modülü bulunamadı. Uygulamayı yeniden derleyin: npm run ios:device');
  }

  const Location = await loadLocationModule();
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Konum izni verilmedi. Ayarlar → Gizlilik → Konum Servisleri');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  const { latitude, longitude } = position.coords;
  const results = await Location.reverseGeocodeAsync({ latitude, longitude });
  const formatted = results.length > 0
    ? formatGeocodedAddress(results[0])
    : `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

  return { formatted, latitude, longitude };
}

export async function openInGoogleMaps(latitude: number, longitude: number, label?: string): Promise<void> {
  const coords = `${latitude},${longitude}`;
  const query = encodeURIComponent(label ?? coords);
  const webUrl = `https://www.google.com/maps/search/?api=1&query=${coords}`;

  if (Platform.OS === 'ios') {
    const appUrl = `comgooglemaps://?q=${query}&center=${coords}&zoom=16`;
    try {
      const canOpenApp = await Linking.canOpenURL(appUrl);
      if (canOpenApp) {
        await Linking.openURL(appUrl);
        return;
      }
    } catch {
      // Fall through to web URL
    }
  }

  if (Platform.OS === 'android') {
    const geoUrl = `geo:${coords}?q=${coords}(${query})`;
    try {
      const canOpenGeo = await Linking.canOpenURL(geoUrl);
      if (canOpenGeo) {
        await Linking.openURL(geoUrl);
        return;
      }
    } catch {
      // Fall through to web URL
    }
  }

  const supported = await Linking.canOpenURL(webUrl);
  if (!supported) {
    throw new Error('Harita bağlantısı açılamadı');
  }
  await Linking.openURL(webUrl);
}
