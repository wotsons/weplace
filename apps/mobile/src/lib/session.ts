import type { AuthTokens } from '@weplace/shared';
import { ApiError } from './api';

export interface TokenStore {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
}

const REJECTED = new Set([400, 401, 403]);

export type RefreshRequest = (refreshToken: string) => Promise<AuthTokens>;

export function createRefresher(store: TokenStore, request: RefreshRequest) {
  let inFlight: Promise<AuthTokens | null> | null = null;

  async function run(): Promise<AuthTokens | null> {
    const current = await store.get();
    if (!current) return null;
    try {
      const tokens = await request(current);
      if (tokens.refreshToken) await store.set(tokens.refreshToken);
      return tokens;
    } catch (error) {
      if (error instanceof ApiError && REJECTED.has(error.status)) {
        await store.clear();
        return null;
      }
      throw error;
    }
  }

  return function refresh(): Promise<AuthTokens | null> {
    inFlight ??= run().finally(() => {
      inFlight = null;
    });
    return inFlight;
  };
}
