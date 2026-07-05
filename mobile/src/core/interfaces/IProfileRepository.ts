import { Profile, UserRole } from '../../shared/types';

export interface IProfileRepository {
  getOrCreate(role: UserRole): Promise<Profile>;
  getByRole(role: UserRole): Promise<Profile | null>;
  getAll(): Promise<Profile[]>;
  update(profile: Partial<Profile> & { id: string }): Promise<Profile>;
}
