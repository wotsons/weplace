import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { inject } from 'vitest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { FETCH } from '../src/auth/password.service';
import type { Mailer, MailMessage } from '../src/mail/mailer';
import { MAILER } from '../src/mail/mailer';

/** Caixa de entrada em memória: os testes leem os códigos enviados por e-mail. */
export class InMemoryMailer implements Mailer {
  readonly sent: MailMessage[] = [];

  send(message: MailMessage): Promise<void> {
    this.sent.push(message);
    return Promise.resolve();
  }

  lastCodeFor(email: string): string {
    const message = [...this.sent].reverse().find((m) => m.to === email);
    const code = message?.text.match(/\b(\d{6})\b/)?.[1];
    if (!code) throw new Error(`Nenhum código enviado para ${email}`);
    return code;
  }
}

export interface TestApp {
  app: NestFastifyApplication;
  mailer: InMemoryMailer;
}

export async function createTestApp(
  envOverrides: Record<string, string> = {},
  options: { fetch?: typeof fetch } = {},
): Promise<TestApp> {
  Object.assign(process.env, inject('env'), envOverrides);

  const mailer = new InMemoryMailer();
  let builder = Test.createTestingModule({ imports: [AppModule] }).overrideProvider(MAILER).useValue(mailer);
  if (options.fetch) builder = builder.overrideProvider(FETCH).useValue(options.fetch);
  const moduleRef = await builder.compile();

  const app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
  await configureApp(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return { app, mailer };
}

let counter = 0;
export function uniqueEmail(prefix = 'user'): string {
  counter += 1;
  return `${prefix}.${Date.now()}.${counter}@example.com`;
}

export const STRONG_PASSWORD = 'uma-senha-longa-e-unica-42';
