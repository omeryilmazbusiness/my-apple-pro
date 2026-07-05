import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { IAuthRepository } from '../../core/interfaces/IAuthRepository';
import { IProfileRepository } from '../../core/interfaces/IProfileRepository';
import { AuthSession, PasswordAssignment, UserRole } from '../../shared/types';
import { STORAGE_KEYS, DEFAULT_ADMIN_PASSWORD, DEFAULT_USER_PASSWORD } from '../../shared/constants';
import { DatabaseService } from '../database/DatabaseService';

async function hashPassword(password: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, password);
}

export class AuthRepository implements IAuthRepository {
  constructor(
    private readonly database: DatabaseService,
    private readonly profileRepository: IProfileRepository
  ) {}

  async getSession(): Promise<AuthSession | null> {
    try {
      const raw = await SecureStore.getItemAsync(STORAGE_KEYS.SESSION);
      if (!raw) return null;
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  }

  async login(role: UserRole, password: string): Promise<AuthSession> {
    const profile = await this.profileRepository.getByRole(role);
    if (!profile) throw new Error('Profile not found');

    const hash = await hashPassword(password);
    if (!profile.passwordHash || profile.passwordHash !== hash) {
      throw new Error('Invalid password');
    }

    return this.saveSession(profile.id, role);
  }

  async loginByPassword(password: string): Promise<AuthSession> {
    const admin = await this.profileRepository.getByRole('admin');
    const user = await this.profileRepository.getByRole('user');
    const hash = await hashPassword(password);

    if (admin?.passwordHash === hash) {
      return this.saveSession(admin.id, 'admin');
    }
    if (user?.passwordHash === hash) {
      return this.saveSession(user.id, 'user');
    }

    throw new Error('Invalid password');
  }

  private async saveSession(profileId: string, role: UserRole): Promise<AuthSession> {
    const session: AuthSession = {
      profileId,
      role,
      isAuthenticated: true,
    };
    await SecureStore.setItemAsync(STORAGE_KEYS.SESSION, JSON.stringify(session));
    return session;
  }

  async seedDefaultPasswords(): Promise<void> {
    const legacyAdminHash = await hashPassword('admin123');
    const legacyUserHash = await hashPassword('user123');

    const adminHash = await this.getPasswordHash('admin');
    if (!adminHash || adminHash === legacyAdminHash) {
      await this.assignPassword({ role: 'admin', password: DEFAULT_ADMIN_PASSWORD });
    }

    const userHash = await this.getPasswordHash('user');
    if (!userHash || userHash === legacyUserHash) {
      await this.assignPassword({ role: 'user', password: DEFAULT_USER_PASSWORD });
    }
  }

  async logout(): Promise<void> {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.SESSION);
  }

  async assignPassword(assignment: PasswordAssignment): Promise<void> {
    const profile = await this.profileRepository.getByRole(assignment.role);
    if (!profile) throw new Error('Profile not found');

    const hash = await hashPassword(assignment.password);
    await this.profileRepository.update({
      id: profile.id,
      passwordHash: hash,
    });
  }

  async hasPassword(role: UserRole): Promise<boolean> {
    const hash = await this.getPasswordHash(role);
    return hash !== null && hash.length > 0;
  }

  async getPasswordHash(role: UserRole): Promise<string | null> {
    const profile = await this.profileRepository.getByRole(role);
    return profile?.passwordHash ?? null;
  }
}
