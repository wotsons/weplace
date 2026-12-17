import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  type AuthTokens,
  type ForgotPasswordInput,
  type LoginInput,
  type RefreshInput,
  type RegisterInput,
  type ResendVerificationInput,
  type ResetPasswordInput,
  type VerifyEmailInput,
} from '@weplace/shared';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ReqMeta, type RequestMeta } from '../common/request-meta';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ENV } from '../config/config.module';
import type { Env } from '../config/env';
import { AccessTokenGuard, CurrentUser, type AuthUser } from './access-token.guard';
import { AuthService, CODE_SENT_MESSAGE } from './auth.service';

export const REFRESH_COOKIE = 'wp_rt';

// Na web o refresh vem só no cookie, e o navegador manda a requisição sem corpo.
const optionalRefreshBody = refreshSchema.optional();

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Post('register')
  @HttpCode(202)
  async register(
    @Body(new ZodValidationPipe(registerSchema)) body: RegisterInput,
    @ReqMeta() meta: RequestMeta,
  ) {
    await this.auth.register(body, meta);
    return { message: CODE_SENT_MESSAGE };
  }

  @Post('email/resend')
  @HttpCode(202)
  async resend(@Body(new ZodValidationPipe(resendVerificationSchema)) body: ResendVerificationInput) {
    await this.auth.resendVerification(body.email);
    return { message: CODE_SENT_MESSAGE };
  }

  @Post('email/verify')
  @HttpCode(200)
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema)) body: VerifyEmailInput,
    @ReqMeta() meta: RequestMeta,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    return this.deliver(await this.auth.verifyEmail(body, meta), meta, reply);
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @ReqMeta() meta: RequestMeta,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    return this.deliver(await this.auth.login(body, meta), meta, reply);
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Body(new ZodValidationPipe(optionalRefreshBody)) body: RefreshInput | undefined,
    @Req() req: FastifyRequest,
    @ReqMeta() meta: RequestMeta,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    const token = body?.refreshToken ?? req.cookies[REFRESH_COOKIE];
    return this.deliver(await this.auth.refresh(token, meta), meta, reply);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(
    @Body(new ZodValidationPipe(optionalRefreshBody)) body: RefreshInput | undefined,
    @Req() req: FastifyRequest,
    @ReqMeta() meta: RequestMeta,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    await this.auth.logout(body?.refreshToken ?? req.cookies[REFRESH_COOKIE], meta);
    reply.clearCookie(REFRESH_COOKIE, { path: '/auth' });
  }

  @Post('logout-all')
  @HttpCode(204)
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  async logoutAll(
    @CurrentUser() user: AuthUser,
    @ReqMeta() meta: RequestMeta,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    await this.auth.logoutAll(user.id, meta);
    reply.clearCookie(REFRESH_COOKIE, { path: '/auth' });
  }

  @Get('sessions')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  sessions(@CurrentUser() user: AuthUser) {
    return this.auth.listSessions(user.id);
  }

  @Post('password/forgot')
  @HttpCode(202)
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput,
    @ReqMeta() meta: RequestMeta,
  ) {
    await this.auth.forgotPassword(body, meta);
    return { message: CODE_SENT_MESSAGE };
  }

  @Post('password/reset')
  @HttpCode(204)
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
    @ReqMeta() meta: RequestMeta,
  ) {
    await this.auth.resetPassword(body, meta);
  }

  /**
   * Web: o refresh token vai só em cookie httpOnly (JavaScript não lê), restrito a /auth.
   * Mobile: vai no corpo, e o app guarda no armazenamento seguro do aparelho.
   */
  private deliver(tokens: AuthTokens, meta: RequestMeta, reply: FastifyReply): AuthTokens {
    if (!meta.isWebClient) return tokens;

    reply.setCookie(REFRESH_COOKIE, tokens.refreshToken ?? '', {
      httpOnly: true,
      secure: this.env.COOKIE_SECURE,
      sameSite: 'strict',
      path: '/auth',
      expires: new Date(tokens.refreshTokenExpiresAt),
    });
    const { refreshToken: _omit, ...rest } = tokens;
    return rest;
  }
}
