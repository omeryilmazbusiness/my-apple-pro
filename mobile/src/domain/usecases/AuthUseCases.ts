import { container } from '../../core/di/ServiceContainer';
import { AuthSession, UserRole } from '../../shared/types';

export class LoginUseCase {
  async execute(role: UserRole, password: string): Promise<AuthSession> {
    return container.authRepository.login(role, password);
  }
}

export class LoginByPasswordUseCase {
  async execute(password: string): Promise<AuthSession> {
    return container.authRepository.loginByPassword(password);
  }
}

export class LogoutUseCase {
  async execute(): Promise<void> {
    return container.authRepository.logout();
  }
}

export class AssignPasswordUseCase {
  async execute(role: UserRole, password: string): Promise<void> {
    if (password.length < 4) throw new Error('Password must be at least 4 characters');
    return container.authRepository.assignPassword({ role, password });
  }
}

export class CheckPasswordRequiredUseCase {
  async execute(role: UserRole): Promise<boolean> {
    return container.authRepository.hasPassword(role);
  }
}
