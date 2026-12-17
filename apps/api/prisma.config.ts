import { defineConfig } from 'prisma/config';

// O Prisma 7 não carrega o .env sozinho. Em CI as variáveis já vêm do ambiente.
try {
  process.loadEnvFile('.env');
} catch {
  // sem .env: usa o ambiente atual
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env['DATABASE_URL'],
  },
});
