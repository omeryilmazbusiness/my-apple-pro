import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as Network from 'expo-network';
import { IDeviceRepository } from '../../core/interfaces/IDeviceRepository';
import { IProfileRepository } from '../../core/interfaces/IProfileRepository';
import { DeviceInfo } from '../../shared/types';
import { DatabaseService } from '../database/DatabaseService';
import { formatGeocodedAddress, resolveCurrentAddress } from '../location/LocationService';
import { hasLocationModule, loadLocationModule } from '../../shared/utils/nativeModuleGuard';

function generateId(): string {
  return Crypto.randomUUID();
}

export class DeviceRepository implements IDeviceRepository {
  constructor(
    private readonly database: DatabaseService,
    private readonly profileRepository: IProfileRepository
  ) {}

  async register(): Promise<DeviceInfo> {
    return this.ensureRegistered();
  }

  async ensureRegistered(): Promise<DeviceInfo> {
    const current = await this.getCurrent();
    if (current) {
      this.touchLastSeen(current.id);
      return current;
    }

    const profile = await this.profileRepository.getOrCreate('user');
    const now = new Date().toISOString();
    const ip = await this.fetchIpAddress();

    const device: DeviceInfo = {
      id: generateId(),
      profileId: profile.id,
      deviceName: Device.deviceName ?? 'Unknown Device',
      deviceModel: Device.modelName ?? 'Unknown Model',
      osVersion: `${Device.osName} ${Device.osVersion}`,
      ipAddress: ip,
      latitude: null,
      longitude: null,
      address: null,
      lastSeen: now,
      createdAt: now,
    };

    await this.insertDevice(device);
    return device;
  }

  async refresh(): Promise<DeviceInfo> {
    const current = await this.getCurrent();
    if (!current) return this.ensureRegistered();

    const ip = await this.fetchIpAddress();
    const updated: DeviceInfo = {
      ...current,
      ipAddress: ip,
      lastSeen: new Date().toISOString(),
    };

    await this.updateDevice(updated);
    return updated;
  }

  private touchLastSeen(deviceId: string): void {
    const db = this.database.getDb();
    db.runAsync('UPDATE devices SET last_seen = ? WHERE id = ?', [
      new Date().toISOString(),
      deviceId,
    ]).catch(() => {});
  }

  async fetchCurrentLocation(deviceId: string): Promise<DeviceInfo> {
    const device = await this.getById(deviceId);
    if (!device) throw new Error('Cihaz bulunamadı');

    const resolved = await resolveCurrentAddress();
    const updated: DeviceInfo = {
      ...device,
      latitude: resolved.latitude,
      longitude: resolved.longitude,
      address: resolved.formatted,
      lastSeen: new Date().toISOString(),
    };
    await this.updateDevice(updated);
    return updated;
  }

  async updateLocation(latitude: number, longitude: number): Promise<void> {
    const current = await this.getCurrent();
    if (!current) return;
    await this.updateDevice({ ...current, latitude, longitude });
  }

  async updateIpAddress(ip: string): Promise<void> {
    const current = await this.getCurrent();
    if (!current) return;
    await this.updateDevice({ ...current, ipAddress: ip });
  }

  async getAll(): Promise<DeviceInfo[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM devices ORDER BY last_seen DESC'
    );
    return rows.map((row) => this.mapRow(row));
  }

  async getById(id: string): Promise<DeviceInfo | null> {
    const db = this.database.getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM devices WHERE id = ?',
      [id]
    );
    return row ? this.mapRow(row) : null;
  }

  async getCurrent(): Promise<DeviceInfo | null> {
    const profile = await this.profileRepository.getByRole('user');
    if (!profile) return null;

    const db = this.database.getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM devices WHERE profile_id = ? ORDER BY last_seen DESC LIMIT 1',
      [profile.id]
    );
    return row ? this.mapRow(row) : null;
  }

  private async fetchIpAddress(): Promise<string> {
    try {
      const ip = await Network.getIpAddressAsync();
      return ip ?? '0.0.0.0';
    } catch {
      return '0.0.0.0';
    }
  }

  private async applyLocation(device: DeviceInfo): Promise<void> {
    if (!hasLocationModule()) return;
    try {
      const Location = await loadLocationModule();
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      device.latitude = loc.coords.latitude;
      device.longitude = loc.coords.longitude;
      const results = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (results.length > 0) {
        device.address = formatGeocodedAddress(results[0]);
      }
    } catch {
      // Location optional
    }
  }

  private async insertDevice(device: DeviceInfo): Promise<void> {
    const db = this.database.getDb();
    await db.runAsync(
      `INSERT INTO devices (id, profile_id, device_name, device_model, os_version, ip_address, latitude, longitude, address, last_seen, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        device.id, device.profileId, device.deviceName, device.deviceModel,
        device.osVersion, device.ipAddress, device.latitude, device.longitude,
        device.address, device.lastSeen, device.createdAt,
      ]
    );
  }

  private async updateDevice(device: DeviceInfo): Promise<void> {
    const db = this.database.getDb();
    await db.runAsync(
      `UPDATE devices SET ip_address = ?, latitude = ?, longitude = ?, address = ?, last_seen = ? WHERE id = ?`,
      [device.ipAddress, device.latitude, device.longitude, device.address, device.lastSeen, device.id]
    );
  }

  private mapRow(row: Record<string, unknown>): DeviceInfo {
    return {
      id: row.id as string,
      profileId: row.profile_id as string,
      deviceName: row.device_name as string,
      deviceModel: row.device_model as string,
      osVersion: row.os_version as string,
      ipAddress: row.ip_address as string,
      latitude: row.latitude as number | null,
      longitude: row.longitude as number | null,
      address: (row.address as string | null) ?? null,
      lastSeen: row.last_seen as string,
      createdAt: row.created_at as string,
    };
  }
}
