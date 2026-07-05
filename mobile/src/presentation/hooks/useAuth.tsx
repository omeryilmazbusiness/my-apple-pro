import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { container } from '../../core/di/ServiceContainer';
import {
  LoginByPasswordUseCase,
  LoginUseCase,
  LogoutUseCase,
  CheckPasswordRequiredUseCase,
} from '../../domain/usecases/AuthUseCases';
import { AuthSession, UserRole } from '../../shared/types';

interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  login: (role: UserRole, password: string) => Promise<void>;
  loginWithPassword: (password: string) => Promise<AuthSession>;
  logout: () => Promise<void>;
  requiresPassword: (role: UserRole) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await container.initialize();
      const stored = await container.authRepository.getSession();
      setSession(stored);
      setIsLoading(false);
    })();
  }, []);

  const login = useCallback(async (role: UserRole, password: string) => {
    const useCase = new LoginUseCase();
    const result = await useCase.execute(role, password);
    setSession(result);
  }, []);

  const loginWithPassword = useCallback(async (password: string) => {
    const useCase = new LoginByPasswordUseCase();
    const result = await useCase.execute(password);
    setSession(result);
    return result;
  }, []);

  const logout = useCallback(async () => {
    const useCase = new LogoutUseCase();
    await useCase.execute();
    setSession(null);
  }, []);

  const requiresPassword = useCallback(async (role: UserRole) => {
    const useCase = new CheckPasswordRequiredUseCase();
    return useCase.execute(role);
  }, []);

  return (
    <AuthContext.Provider value={{ session, isLoading, login, loginWithPassword, logout, requiresPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
