import { Inject, Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import { ENV } from '../config/config.module';
import type { Env } from '../config/env';
import { VerificationPurpose } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { hmacSha256, safeEqual } from './crypto.util';

/**
 * Códigos de 6 dígitos para confirmação de e-mail e redefinição de senha.
 * - Guardados como HMAC (com segredo do servidor), nunca em texto.
 * - Emitir um novo código invalida os anteriores da mesma finalidade.
 * - Uso único, com expiração e limite de tentativas contado no banco
 *   (vale também para requisições concorrentes).
 */
@Injectable()
export class VerificationCodeService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Devolve `null` quando a conta atingiu o teto de códigos (o chamador não envia e-mail). */
  async issue(userId: string, purpose: VerificationPurpose): Promise<string | null> {
    const now = new Date();
    const [lastHour, lastDay] = await Promise.all([
      this.countIssuedSince(userId, purpose, new Date(now.getTime() - 60 * 60_000)),
      this.countIssuedSince(userId, purpose, new Date(now.getTime() - 24 * 60 * 60_000)),
    ]);
    if (lastHour >= this.env.CODE_MAX_PER_HOUR || lastDay >= this.env.CODE_MAX_PER_DAY) {
      return null;
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

    await this.prisma.$transaction([
      this.prisma.verificationCode.updateMany({
        where: { userId, purpose, consumedAt: null },
        data: { consumedAt: now },
      }),
      this.prisma.verificationCode.create({
        data: {
          userId,
          purpose,
          codeHash: this.hash(userId, purpose, code),
          expiresAt: new Date(now.getTime() + this.env.CODE_TTL_MINUTES * 60_000),
        },
      }),
    ]);

    return code;
  }

  async consume(userId: string, purpose: VerificationPurpose, code: string): Promise<boolean> {
    const record = await this.prisma.verificationCode.findFirst({
      where: { userId, purpose, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) return false;

    // Conta a tentativa antes de comparar; o filtro garante o teto mesmo sob concorrência.
    const attempt = await this.prisma.verificationCode.updateMany({
      where: { id: record.id, consumedAt: null, attempts: { lt: this.env.CODE_MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (attempt.count === 0) return false;

    if (!safeEqual(record.codeHash, this.hash(userId, purpose, code))) return false;

    const consumed = await this.prisma.verificationCode.updateMany({
      where: { id: record.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    return consumed.count === 1;
  }

  private countIssuedSince(userId: string, purpose: VerificationPurpose, since: Date): Promise<number> {
    return this.prisma.verificationCode.count({ where: { userId, purpose, createdAt: { gte: since } } });
  }

  private hash(userId: string, purpose: VerificationPurpose, code: string): string {
    return hmacSha256(this.env.CODE_HMAC_SECRET, `${purpose}:${userId}:${code}`);
  }
}
