import type { AuthTokens, PublicUser } from '@weplace/shared';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { api } from './api';
import { createRefresher } from './session';
import { secureTokenStore } from './token-store';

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

const refreshSession = createRefresher(secureTokenStore, (refreshToken) =>
  api<AuthTokens>('/auth/refresh', { method: 'POST', body: { refreshToken } }),
);

const RENEW_BEFORE_MS = 60_000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<PublicUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const expiresAtRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setExpiresAt(null);
    expiresAtRef.current = null;
    setStatus('anonymous');
  }, []);

  const start = useCallback(async (tokens: AuthTokens) => {
    if (tokens.refreshToken) await secureTokenStore.set(tokens.refreshToken);
    const me = await api<PublicUser>('/me', { token: tokens.accessToken });
    const nextExpiresAt = Date.now() + tokens.accessTokenExpiresIn * 1000;
    setAccessToken(tokens.accessToken);
    setUser(me);
    setExpiresAt(nextExpiresAt);
    expiresAtRef.current = nextExpiresAt;
    setStatus('authenticated');
  }, []);

  const renew = useCallback(
    () =>
      refreshSession()
        .then((tokens) => (tokens ? start(tokens) : clear()))
        .catch(() => setStatus((current) => (current === 'loading' ? 'anonymous' : current))),
    [start, clear],
  );

  useEffect(() => {
    refreshSession()
      .then((tokens) => (tokens ? start(tokens) : clear()))
      .catch(() => setStatus('anonymous'));
  }, [start, clear]);

  useEffect(() => {
    if (expiresAt === null) return;
    const timer = setTimeout(() => void renew(), Math.max(expiresAt - Date.now() - RENEW_BEFORE_MS, 30_000));
    return () => clearTimeout(timer);
  }, [expiresAt, renew]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      const current = expiresAtRef.current;
      if (state === 'active' && current !== null && Date.now() > current - RENEW_BEFORE_MS) void renew();
    });
    return () => subscription.remove();
  }, [renew]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      accessToken,
      async login(email, password) {
        await start(await api<AuthTokens>('/auth/login', { method: 'POST', body: { email, password } }));
      },
      async register(name, email, password) {
        await api('/auth/register', { method: 'POST', body: { name, email, password } });
      },
      async verifyEmail(email, code, password) {
        await start(await api<AuthTokens>('/auth/email/verify', { method: 'POST', body: { email, code, password } }));
      },
      async logout() {
        const refreshToken = await secureTokenStore.get();
        if (refreshToken) {
          await api('/auth/logout', { method: 'POST', body: { refreshToken } }).catch(() => undefined);
        }
        await secureTokenStore.clear();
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
