import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  getSession,
  loginWithEmail,
  logoutSession,
  registerAccount,
  updateAccount,
} from '../services/storage';
import type { SessionUser } from '../types';

type AuthResult = { ok: boolean; error?: string; user?: SessionUser };

interface AuthContextValue {
  user: SessionUser | null;
  login: (email: string, password: string, remember: boolean) => AuthResult;
  register: (payload: { name: string; email: string; phone: string; password: string }) => AuthResult;
  logout: () => void;
  updateProfile: (updates: { name: string; email: string; phone: string }) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => getSession());

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: (email, password, remember) => {
        const result = loginWithEmail(email, password, remember);
        if (!result.ok) return { ok: false, error: result.error };
        setUser(result.user);
        return { ok: true, user: result.user };
      },
      register: (payload) => {
        const result = registerAccount(payload);
        if (!result.ok) return { ok: false, error: result.error };
        setUser(result.user);
        return { ok: true, user: result.user };
      },
      logout: () => {
        logoutSession();
        setUser(null);
      },
      updateProfile: (updates) => {
        const updated = updateAccount(updates);
        if (updated) setUser(updated);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
