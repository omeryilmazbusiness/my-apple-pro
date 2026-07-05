import { AuthSession, PasswordAssignment, UserRole } from '../../shared/types';

export interface IAuthRepository {
  getSession(): Promise<AuthSession | null>;
  login(role: UserRole, password: string): Promise<AuthSession>;
  loginByPassword(password: string): Promise<AuthSession>;
  logout(): Promise<void>;
  assignPassword(assignment: PasswordAssignment): Promise<void>;
  hasPassword(role: UserRole): Promise<boolean>;
  getPasswordHash(role: UserRole): Promise<string | null>;
  seedDefaultPasswords(): Promise<void>;
}
