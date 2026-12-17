import { z } from 'zod';

const bool = z
  .enum(['true', 'false'])
  .transform((v) => v === 'true');

// Chaves PEM podem vir em base64 (uma linha, prático para variáveis de ambiente).
const pem = z
  .string()
  .min(1)
  .transform((v) => (v.includes('BEGIN') ? v : Buffer.from(v, 'base64').toString('utf8')));

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.url(),

  JWT_PRIVATE_KEY: pem,
  JWT_PUBLIC_KEY: pem,
  JWT_ISSUER: z.string().default('weplace-api'),
  JWT_AUDIENCE: z.string().default('weplace'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),

  // Segredo do HMAC dos códigos de verificação (6 dígitos têm pouca entropia).
  CODE_HMAC_SECRET: z.string().min(32),
  CODE_TTL_MINUTES: z.coerce.number().int().min(1).max(60).default(10),
  CODE_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
  // Teto de códigos emitidos por conta e finalidade. Sem isso, pedir um código novo
  // zeraria o limite de tentativas (e permitiria lotar a caixa de e-mail da vítima).
  CODE_MAX_PER_HOUR: z.coerce.number().int().min(1).default(3),
  CODE_MAX_PER_DAY: z.coerce.number().int().min(1).default(10),

  // Bloqueio por conta após falhas seguidas de login.
  LOGIN_MAX_FAILURES: z.coerce.number().int().min(3).default(10),
  LOGIN_LOCK_MINUTES: z.coerce.number().int().min(1).default(15),

  // Limite por IP nas rotas de autenticação (requisições por minuto).
  AUTH_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(10),

  // Consulta senhas vazadas no Have I Been Pwned (k-anonymity).
  PASSWORD_BREACH_CHECK: bool.default(true),

  COOKIE_SECURE: bool.default(true),
  // Só ative atrás de um proxy confiável; senão o IP do cliente pode ser forjado via X-Forwarded-For.
  TRUST_PROXY: bool.default(false),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3001')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Variáveis de ambiente inválidas:\n${issues}`);
  }
  return parsed.data;
}
