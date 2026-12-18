'use client';

import type { AuthTokens, PublicUser } from '@weplace/shared';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';

type Status = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: Status;
  user: PublicUser | null;
  accessToken: string | null;
  login(email: string, password: string): Promise<void>;
  register(name: string, email: string, password: string): Promise<void>;
  verifyEmail(email: string, code: string, password: string): Promise<void>;
  logout(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

let refreshInFlight: Promise<AuthTokens> | null = null;

function refreshSession(): Promise<AuthTokens> {
  refreshInFlight ??= api<AuthTokens>('/auth/refresh', { method: 'POST', web: true }).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<PublicUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [expiresIn, setExpiresIn] = useState<number | null>(null);

  const clear = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setExpiresIn(null);
    setStatus('anonymous');
  }, []);

  const start = useCallback(async (tokens: AuthTokens) => {
    setAccessToken(tokens.accessToken);
    setUser(await api<PublicUser>('/me', { token: tokens.accessToken }));
    setExpiresIn(tokens.accessTokenExpiresIn);
    setStatus('authenticated');
  }, []);

  useEffect(() => {
    refreshSession().then(start, clear);
  }, [start, clear]);

  useEffect(() => {
    if (expiresIn === null) return;
    const renewInMs = Math.max(expiresIn - 60, 30) * 1000;
    const timer = setTimeout(() => {
      refreshSession().then(start, clear);
    }, renewInMs);
    return () => clearTimeout(timer);
  }, [accessToken, expiresIn, start, clear]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      accessToken,
      async login(email, password) {
        await start(await api<AuthTokens>('/auth/login', { method: 'POST', web: true, body: { email, password } }));
      },
      async register(name, email, password) {
        await api('/auth/register', { method: 'POST', body: { name, email, password } });
      },
      async verifyEmail(email, code, password) {
        await start(
          await api<AuthTokens>('/auth/email/verify', { method: 'POST', web: true, body: { email, code, password } }),
        );
      },
      async logout() {
        await api('/auth/logout', { method: 'POST', web: true }).catch(() => undefined);
        clear();
      },
    }),
    [status, user, accessToken, start, clear],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de AuthProvider');
  return context;
}
