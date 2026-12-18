import type { AuthTokens } from '@weplace/shared';
import { ApiError } from './api';
import { createRefresher, type TokenStore } from './session';

function memoryStore(initial: string | null): TokenStore & { value: string | null } {
  return {
    value: initial,
    async get() {
      return this.value;
    },
    async set(token) {
      this.value = token;
    },
    async clear() {
      this.value = null;
    },
  };
}

const tokens = (refreshToken: string): AuthTokens => ({
  accessToken: 'access',
  accessTokenExpiresIn: 900,
  refreshToken,
  refreshTokenExpiresAt: '2027-01-01T00:00:00.000Z',
});

describe('createRefresher', () => {
  it('não chama a API sem refresh token salvo', async () => {
    const request = jest.fn();
    await expect(createRefresher(memoryStore(null), request)()).resolves.toBeNull();
    expect(request).not.toHaveBeenCalled();
  });

  it('salva o refresh token rotacionado', async () => {
    const store = memoryStore('old');
    const request = jest.fn().mockResolvedValue(tokens('new'));
    await createRefresher(store, request)();
    expect(request).toHaveBeenCalledWith('old');
    expect(store.value).toBe('new');
  });

  it('chamadas simultâneas compartilham uma única rotação', async () => {
    const store = memoryStore('old');
    const request = jest.fn().mockResolvedValue(tokens('new'));
    const refresh = createRefresher(store, request);
    const [a, b] = await Promise.all([refresh(), refresh()]);
    expect(request).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
  });

  it('apaga o token recusado pela API', async () => {
    const store = memoryStore('revoked');
    const request = jest.fn().mockRejectedValue(new ApiError(401, 'Sessão inválida'));
    await expect(createRefresher(store, request)()).resolves.toBeNull();
    expect(store.value).toBeNull();
  });

  it('mantém o token quando a falha é de rede, limite ou servidor', async () => {
    const store = memoryStore('valid');
    const refresh = createRefresher(store, jest.fn().mockRejectedValue(new TypeError('Network request failed')));
    await expect(refresh()).rejects.toThrow('Network request failed');
    expect(store.value).toBe('valid');

    const failing = createRefresher(store, jest.fn().mockRejectedValue(new ApiError(503, 'Indisponível')));
    await expect(failing()).rejects.toThrow('Indisponível');
    expect(store.value).toBe('valid');

    const throttled = createRefresher(store, jest.fn().mockRejectedValue(new ApiError(429, 'Muitas tentativas')));
    await expect(throttled()).rejects.toThrow('Muitas tentativas');
    expect(store.value).toBe('valid');
  });
});
