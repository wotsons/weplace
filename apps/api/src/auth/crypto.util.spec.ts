import { describe, expect, it } from 'vitest';
import { hmacSha256, randomToken, safeEqual, sha256 } from './crypto.util';

describe('crypto.util', () => {
  it('gera tokens únicos com 256 bits', () => {
    const a = randomToken();
    expect(a).not.toBe(randomToken());
    expect(Buffer.from(a, 'base64url')).toHaveLength(32);
  });

  it('hash determinístico e HMAC dependente do segredo', () => {
    expect(sha256('x')).toBe(sha256('x'));
    expect(hmacSha256('segredo-1', '123456')).not.toBe(hmacSha256('segredo-2', '123456'));
  });

  it('compara em tempo constante, inclusive com tamanhos diferentes', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });
});
