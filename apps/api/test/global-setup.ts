import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import type { TestProject } from 'vitest/node';

let container: StartedPostgreSqlContainer | undefined;

declare module 'vitest' {
  export interface ProvidedContext {
    env: Record<string, string>;
  }
}

/** Sobe o banco, aplica as migrações reais e gera chaves descartáveis para a suíte. */
export async function setup(project: TestProject): Promise<void> {
  container = await new PostgreSqlContainer('postgis/postgis:17-3.5').start();
  // No WSL, "localhost" pode resolver para IPv6 e falhar; força IPv4.
  const databaseUrl = container.getConnectionUri().replace('@localhost:', '@127.0.0.1:');

  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'inherit',
  });

  const { privateKey, publicKey } = generateKeyPairSync('ed25519', {
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });

  project.provide('env', {
    NODE_ENV: 'test',
    DATABASE_URL: databaseUrl,
    JWT_PRIVATE_KEY: privateKey,
    JWT_PUBLIC_KEY: publicKey,
    CODE_HMAC_SECRET: randomBytes(32).toString('hex'),
    PASSWORD_BREACH_CHECK: 'false',
    COOKIE_SECURE: 'false',
    LOGIN_MAX_FAILURES: '3',
    // Alto o bastante para a suíte; o teste de limite usa o próprio valor.
    AUTH_RATE_LIMIT_PER_MINUTE: '1000',
  });
}

export async function teardown(): Promise<void> {
  await container?.stop();
}
