import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import type { FastifyRequest } from 'fastify';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ENV } from './config/config.module';
import type { Env } from './config/env';
import { HealthController } from './health/health.controller';
import { ListingsModule } from './listings/listings.module';
import { MailModule } from './mail/mail.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule,
    LoggerModule.forRootAsync({
      inject: [ENV],
      useFactory: (env: Env) => ({
        pinoHttp: {
          level: env.NODE_ENV === 'test' ? 'silent' : 'info',
          // Credenciais nunca vão para o log.
          redact: [
            'req.headers.authorization',
            'req.headers.cookie',
            'res.headers["set-cookie"]',
          ],
          transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
        },
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ENV],
      useFactory: (env: Env) => ({
        throttlers: [
          { name: 'default', ttl: 60_000, limit: 120 },
          {
            // Limite mais rígido por IP nas rotas de autenticação.
            name: 'auth',
            ttl: 60_000,
            limit: env.AUTH_RATE_LIMIT_PER_MINUTE,
            skipIf: (ctx) => !ctx.switchToHttp().getRequest<FastifyRequest>().url.startsWith('/auth'),
          },
        ],
      }),
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    UsersModule,
    ListingsModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
