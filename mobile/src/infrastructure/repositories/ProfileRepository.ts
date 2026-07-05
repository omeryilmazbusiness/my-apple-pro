import * as Crypto from 'expo-crypto';
import { IProfileRepository } from '../../core/interfaces/IProfileRepository';
import { Profile, UserRole } from '../../shared/types';
import { DatabaseService } from '../database/DatabaseService';

function generateId(): string {
  return Crypto.randomUUID();
}

export class ProfileRepository implements IProfileRepository {
  constructor(private readonly database: DatabaseService) {}

  async getOrCreate(role: UserRole): Promise<Profile> {
    const existing = await this.getByRole(role);
    if (existing) return existing;

    const now = new Date().toISOString();
    const profile: Profile = {
      id: generateId(),
      role,
      deviceId: generateId(),
      passwordHash: null,
      createdAt: now,
      updatedAt: now,
    };

    const db = this.database.getDb();
    await db.runAsync(
      `INSERT INTO profiles (id, role, device_id, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [profile.id, profile.role, profile.deviceId, null, profile.createdAt, profile.updatedAt]
    );
    return profile;
  }

  async getByRole(role: UserRole): Promise<Profile | null> {
    const db = this.database.getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM profiles WHERE role = ?',
      [role]
    );
    return row ? this.mapRow(row) : null;
  }

  async getAll(): Promise<Profile[]> {
    const db = this.database.getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>('SELECT * FROM profiles');
    return rows.map((row) => this.mapRow(row));
  }

  async update(profile: Partial<Profile> & { id: string }): Promise<Profile> {
    const existing = await this.getById(profile.id);
    if (!existing) throw new Error('Profile not found');

    const updated: Profile = {
      ...existing,
      ...profile,
      updatedAt: new Date().toISOString(),
    };

    const db = this.database.getDb();
    await db.runAsync(
      `UPDATE profiles SET device_id = ?, password_hash = ?, updated_at = ? WHERE id = ?`,
      [updated.deviceId, updated.passwordHash, updated.updatedAt, updated.id]
    );
    return updated;
  }

  private async getById(id: string): Promise<Profile | null> {
    const db = this.database.getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM profiles WHERE id = ?',
      [id]
    );
    return row ? this.mapRow(row) : null;
  }

  private mapRow(row: Record<string, unknown>): Profile {
    return {
      id: row.id as string,
      role: row.role as UserRole,
      deviceId: row.device_id as string,
      passwordHash: row.password_hash as string | null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
