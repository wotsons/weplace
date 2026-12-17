import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  calculateJwkThumbprint,
  exportJWK,
  importPKCS8,
  importSPKI,
  jwtVerify,
  SignJWT,
  type CryptoKey,
  type JWK,
} from 'jose';
import { ENV } from '../config/config.module';
import type { Env } from '../config/env';
import { randomToken, sha256 } from './crypto.util';

const ALG = 'EdDSA';

/**
 * Access token: JWT curto (15 min) assinado com Ed25519. O `kid` permite trocar
 * a chave publicando a nova em /.well-known/jwks.json antes de aposentar a antiga.
 * Refresh token: valor opaco aleatório; o banco guarda só o SHA-256.
 */
@Injectable()
export class TokenService implements OnModuleInit {
  private privateKey!: CryptoKey;
  private publicKey!: CryptoKey;
  private publicJwk!: JWK;
  private kid!: string;

  constructor(@Inject(ENV) private readonly env: Env) {}

  async onModuleInit(): Promise<void> {
    this.privateKey = await importPKCS8(this.env.JWT_PRIVATE_KEY, ALG);
    this.publicKey = await importSPKI(this.env.JWT_PUBLIC_KEY, ALG, { extractable: true });
    const jwk = await exportJWK(this.publicKey);
    this.kid = await calculateJwkThumbprint(jwk);
    this.publicJwk = { ...jwk, kid: this.kid, alg: ALG, use: 'sig' };
  }

  get accessTokenTtlSeconds(): number {
    return this.env.ACCESS_TOKEN_TTL_SECONDS;
  }

  signAccessToken(userId: string): Promise<string> {
    return new SignJWT({})
      .setProtectedHeader({ alg: ALG, kid: this.kid, typ: 'JWT' })
      .setSubject(userId)
      .setIssuer(this.env.JWT_ISSUER)
      .setAudience(this.env.JWT_AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(`${this.env.ACCESS_TOKEN_TTL_SECONDS}s`)
      .setJti(randomUUID())
      .sign(this.privateKey);
  }

  /** Lança erro se a assinatura, o emissor, a audiência ou a validade não conferirem. */
  async verifyAccessToken(token: string): Promise<{ userId: string }> {
    const { payload } = await jwtVerify(token, this.publicKey, {
      issuer: this.env.JWT_ISSUER,
      audience: this.env.JWT_AUDIENCE,
      algorithms: [ALG],
    });
    if (!payload.sub) throw new Error('Token sem subject');
    return { userId: payload.sub };
  }

  generateRefreshToken(): { token: string; hash: string; expiresAt: Date } {
    const token = randomToken(32);
    const expiresAt = new Date(Date.now() + this.env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
    return { token, hash: sha256(token), expiresAt };
  }

  jwks(): { keys: JWK[] } {
    return { keys: [this.publicJwk] };
  }
}
