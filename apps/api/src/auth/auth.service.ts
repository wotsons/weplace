import {
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type {
  AuthTokens,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from '@weplace/shared';
import type { RequestMeta } from '../common/request-meta';
import { ENV } from '../config/config.module';
import type { Env } from '../config/env';
import { AuthEventType, VerificationPurpose } from '../generated/prisma/client';
import { MAILER, type Mailer } from '../mail/mailer';
import { PrismaService } from '../prisma/prisma.service';
import { alreadyRegisteredEmail, passwordResetEmail, verificationEmail } from './auth.emails';
import { AuditService } from './audit.service';
import { sha256 } from './crypto.util';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';
import { VerificationCodeService } from './verification-code.service';

// Mensagens genéricas de propósito: não revelam se a conta existe.
const INVALID_CREDENTIALS = 'E-mail ou senha incorretos';
const INVALID_CODE = 'Código inválido ou expirado';
const INVALID_SESSION = 'Sessão inválida';
export const CODE_SENT_MESSAGE = 'Se o e-mail puder ser usado, enviamos um código para ele.';

class RefreshReuseError extends Error {}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly codes: VerificationCodeService,
    private readonly audit: AuditService,
    @Inject(MAILER) private readonly mailer: Mailer,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /**
   * Responde igual para e-mail novo e já cadastrado (evita enumeração de contas).
   * A conta nasce sem e-mail confirmado; a sessão só abre em `verifyEmail`.
   */
  async register(input: RegisterInput, meta: RequestMeta): Promise<void> {
    // O trabalho caro (consulta ao HIBP e argon2) roda em todos os caminhos, antes de
    // saber se a conta existe: senão o tempo de resposta denunciaria quem tem cadastro.
    await this.assertPasswordNotBreached(input.password);
    const passwordHash = await this.passwords.hash(input.password);

    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing?.emailVerifiedAt) {
      await this.mailer.send(alreadyRegisteredEmail(existing.email));
      return;
    }

    if (existing) {
      // Conta ainda não confirmada: o cadastro mais recente define a senha pendente.
      // Como a confirmação exige código + senha, um cadastro feito por terceiros
      // com o e-mail de outra pessoa nunca vira uma conta acessível a eles.
      await this.prisma.user.update({
        where: { id: existing.id },
        data: { name: input.name, passwordHash },
      });
      await this.sendVerificationCode(existing.id, existing.email);
      return;
    }

    const user = await this.prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash },
    });
    await this.audit.record(AuthEventType.REGISTER, user.id, meta);
    await this.sendVerificationCode(user.id, user.email);
  }

  async resendVerification(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && !user.emailVerifiedAt) {
      await this.sendVerificationCode(user.id, user.email);
    }
  }

  async verifyEmail(input: VerifyEmailInput, meta: RequestMeta): Promise<AuthTokens> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || user.emailVerifiedAt) throw new UnauthorizedException(INVALID_CODE);

    const passwordOk = await this.passwords.verify(user.passwordHash, input.password);
    const codeOk = await this.codes.consume(user.id, VerificationPurpose.EMAIL_VERIFICATION, input.code);
    if (!passwordOk || !codeOk) throw new UnauthorizedException(INVALID_CODE);

    await this.prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } });
    await this.audit.record(AuthEventType.EMAIL_VERIFIED, user.id, meta);
    return this.startSession(user.id, meta);
  }

  async login(input: LoginInput, meta: RequestMeta): Promise<AuthTokens> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });

    // Sempre roda o argon2, com ou sem usuário: o tempo de resposta não denuncia a conta.
    const valid = await this.passwords.verify(user?.passwordHash ?? null, input.password);

    // Conta bloqueada responde igual a senha errada (um 429 só para contas reais
    // revelaria quem tem cadastro). A falha não é registrada, para o bloqueio não se
    // prolongar sozinho; redefinir a senha libera na hora.
    if (user && (await this.isLocked(user.id))) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    if (!user || !valid) {
      await this.audit.record(AuthEventType.LOGIN_FAILURE, user?.id ?? null, meta);
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    // Só chega aqui quem sabe a senha, então informar isso não vaza a existência da conta.
    if (!user.emailVerifiedAt) {
      throw new ForbiddenException({ message: 'Confirme seu e-mail para entrar', code: 'EMAIL_NOT_VERIFIED' });
    }

    await this.audit.record(AuthEventType.LOGIN_SUCCESS, user.id, meta);
    return this.startSession(user.id, meta);
  }

  /**
   * Rotação de refresh token com detecção de reuso: um token já trocado que
   * volte a aparecer indica vazamento, e a família inteira é revogada.
   */
  async refresh(rawToken: string | undefined, meta: RequestMeta): Promise<AuthTokens> {
    if (!rawToken) throw new UnauthorizedException(INVALID_SESSION);

    const current = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
    });
    if (!current) throw new UnauthorizedException(INVALID_SESSION);

    if (current.revokedAt || current.replacedById) {
      await this.handleReuse(current.familyId, current.userId, meta);
    }
    if (current.expiresAt <= new Date()) throw new UnauthorizedException(INVALID_SESSION);

    const next = this.tokens.generateRefreshToken();
    try {
      await this.prisma.$transaction(async (tx) => {
        const created = await tx.refreshToken.create({
          data: {
            userId: current.userId,
            familyId: current.familyId,
            tokenHash: next.hash,
            expiresAt: next.expiresAt,
            ip: meta.ip,
            userAgent: meta.userAgent,
          },
        });
        // Condicional: em duas trocas simultâneas do mesmo token, só uma vence.
        const rotated = await tx.refreshToken.updateMany({
          where: { id: current.id, revokedAt: null, replacedById: null },
          data: { revokedAt: new Date(), replacedById: created.id },
        });
        if (rotated.count !== 1) throw new RefreshReuseError();
      });
    } catch (error) {
      if (error instanceof RefreshReuseError) {
        await this.handleReuse(current.familyId, current.userId, meta);
      }
      throw error;
    }

    return this.buildTokens(current.userId, next.token, next.expiresAt);
  }

  /** Encerra a sessão (família) do refresh token apresentado. */
  async logout(rawToken: string | undefined, meta: RequestMeta): Promise<void> {
    if (!rawToken) return;
    const token = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
    });
    if (!token) return;
    await this.revokeFamily(token.familyId);
    await this.audit.record(AuthEventType.LOGOUT, token.userId, meta);
  }

  async logoutAll(userId: string, meta: RequestMeta): Promise<void> {
    await this.revokeAllSessions(userId);
    await this.audit.record(AuthEventType.LOGOUT_ALL, userId, meta);
  }

  async listSessions(userId: string) {
    const tokens = await this.prisma.refreshToken.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: { familyId: true, createdAt: true, ip: true, userAgent: true },
    });
    return tokens.map((t) => ({
      id: t.familyId,
      lastUsedAt: t.createdAt.toISOString(),
      ip: t.ip,
      userAgent: t.userAgent,
    }));
  }

  async forgotPassword(input: ForgotPasswordInput, meta: RequestMeta): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.emailVerifiedAt) return;

    const code = await this.codes.issue(user.id, VerificationPurpose.PASSWORD_RESET);
    if (!code) return;
    await this.mailer.send(passwordResetEmail(user.email, code, this.env.CODE_TTL_MINUTES));
    await this.audit.record(AuthEventType.PASSWORD_RESET_REQUESTED, user.id, meta);
  }

  async resetPassword(input: ResetPasswordInput, meta: RequestMeta): Promise<void> {
    // Antes de gastar o código: com senha vazada, a pessoa tenta outra com o mesmo código.
    await this.assertPasswordNotBreached(input.newPassword);

    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw new UnauthorizedException(INVALID_CODE);

    const ok = await this.codes.consume(user.id, VerificationPurpose.PASSWORD_RESET, input.code);
    if (!ok) throw new UnauthorizedException(INVALID_CODE);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await this.passwords.hash(input.newPassword) },
    });
    // Senha trocada: qualquer sessão aberta (inclusive a de um invasor) cai.
    await this.revokeAllSessions(user.id);
    await this.audit.record(AuthEventType.PASSWORD_RESET, user.id, meta);
  }

  private async startSession(userId: string, meta: RequestMeta): Promise<AuthTokens> {
    const refresh = this.tokens.generateRefreshToken();
    await this.prisma.refreshToken.create({
      data: {
        userId,
        familyId: randomUUID(),
        tokenHash: refresh.hash,
        expiresAt: refresh.expiresAt,
        ip: meta.ip,
        userAgent: meta.userAgent,
      },
    });
    return this.buildTokens(userId, refresh.token, refresh.expiresAt);
  }

  private async buildTokens(userId: string, refreshToken: string, refreshExpiresAt: Date): Promise<AuthTokens> {
    return {
      accessToken: await this.tokens.signAccessToken(userId),
      accessTokenExpiresIn: this.tokens.accessTokenTtlSeconds,
      refreshToken,
      refreshTokenExpiresAt: refreshExpiresAt.toISOString(),
    };
  }

  private async handleReuse(familyId: string, userId: string, meta: RequestMeta): Promise<never> {
    await this.revokeFamily(familyId);
    await this.audit.record(AuthEventType.REFRESH_REUSE_DETECTED, userId, meta);
    throw new UnauthorizedException(INVALID_SESSION);
  }

  private async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async revokeAllSessions(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Bloqueio temporário após N falhas desde o último login bem-sucedido ou
   * redefinição de senha (quem prova ser o dono do e-mail sai do bloqueio na hora).
   */
  private async isLocked(userId: string): Promise<boolean> {
    const windowStart = new Date(Date.now() - this.env.LOGIN_LOCK_MINUTES * 60_000);
    const lastSuccess = await this.prisma.authEvent.findFirst({
      where: { userId, type: { in: [AuthEventType.LOGIN_SUCCESS, AuthEventType.PASSWORD_RESET] } },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    const since =
      lastSuccess && lastSuccess.createdAt > windowStart ? lastSuccess.createdAt : windowStart;

    const failures = await this.prisma.authEvent.count({
      where: { userId, type: AuthEventType.LOGIN_FAILURE, createdAt: { gt: since } },
    });
    return failures >= this.env.LOGIN_MAX_FAILURES;
  }

  private async sendVerificationCode(userId: string, email: string): Promise<void> {
    const code = await this.codes.issue(userId, VerificationPurpose.EMAIL_VERIFICATION);
    if (!code) return;
    await this.mailer.send(verificationEmail(email, code, this.env.CODE_TTL_MINUTES));
  }

  private async assertPasswordNotBreached(password: string): Promise<void> {
    if (await this.passwords.isBreached(password)) {
      throw new UnprocessableEntityException({
        message: 'Esta senha apareceu em vazamentos de dados. Escolha outra.',
        code: 'PASSWORD_BREACHED',
      });
    }
  }
}
