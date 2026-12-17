import { describe, expect, it } from 'vitest';
import { loadEnv } from './env';

const base = {
  DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/db',
  JWT_PRIVATE_KEY: '-----BEGIN PRIVATE KEY-----x',
  JWT_PUBLIC_KEY: Buffer.from('-----BEGIN PUBLIC KEY-----y').toString('base64'),
  CODE_HMAC_SECRET: 'a'.repeat(32),
};

describe('loadEnv', () => {
  it('aplica padrões seguros e decodifica PEM em base64', () => {
    const env = loadEnv(base);
    expect(env.ACCESS_TOKEN_TTL_SECONDS).toBe(900);
    expect(env.COOKIE_SECURE).toBe(true);
    expect(env.TRUST_PROXY).toBe(false);
    expect(env.JWT_PUBLIC_KEY).toBe('-----BEGIN PUBLIC KEY-----y');
  });

  it('falha cedo listando as variáveis inválidas', () => {
    expect(() => loadEnv({ ...base, CODE_HMAC_SECRET: 'curto', DATABASE_URL: 'x' })).toThrow(
      /CODE_HMAC_SECRET[\s\S]*DATABASE_URL|DATABASE_URL[\s\S]*CODE_HMAC_SECRET/,
    );
  });
});
