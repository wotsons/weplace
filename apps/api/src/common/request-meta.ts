import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';

export interface RequestMeta {
  ip: string | null;
  userAgent: string | null;
  isWebClient: boolean;
}

// Dados da requisição usados na auditoria e na escolha cookie x corpo do refresh token.
export const ReqMeta = createParamDecorator((_: unknown, ctx: ExecutionContext): RequestMeta => {
  const req = ctx.switchToHttp().getRequest<FastifyRequest>();
  const ua = req.headers['user-agent'];
  return {
    ip: req.ip ?? null,
    userAgent: typeof ua === 'string' ? ua.slice(0, 256) : null,
    isWebClient: req.headers['x-client-type'] === 'web',
  };
});
