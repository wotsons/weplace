import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/** Token aleatório de alta entropia (256 bits), seguro para URL. */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

/** Hash para tokens de alta entropia (refresh tokens): SHA-256 basta, não é senha. */
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/** HMAC para valores de baixa entropia (códigos de 6 dígitos): sem o segredo, o hash vazado não é quebrável offline. */
export function hmacSha256(secret: string, value: string): string {
  return createHmac('sha256', secret).update(value).digest('hex');
}

/** Comparação em tempo constante. */
export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}
