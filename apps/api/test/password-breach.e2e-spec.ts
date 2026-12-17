import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createHash } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, InMemoryMailer, STRONG_PASSWORD, uniqueEmail } from './helpers';

const LEAKED = 'senha-que-vazou-em-2019';

/** Imita a API de faixas do Have I Been Pwned: só a senha LEAKED aparece como vazada. */
const fakePwnedApi = ((url: string | URL) => {
  const sha1 = createHash('sha1').update(LEAKED).digest('hex').toUpperCase();
  const body = String(url).endsWith(sha1.slice(0, 5)) ? `${sha1.slice(5)}:42\r\nABC:0` : 'ABC:0';
  return Promise.resolve(new Response(body));
}) as typeof fetch;

let app: NestFastifyApplication;
let mailer: InMemoryMailer;

beforeAll(async () => {
  ({ app, mailer } = await createTestApp({ PASSWORD_BREACH_CHECK: 'true' }, { fetch: fakePwnedApi }));
});

afterAll(async () => {
  await app.close();
});

function post(url: string, payload: object) {
  return app.inject({ method: 'POST', url, payload });
}

async function signUp(email: string): Promise<void> {
  await post('/auth/register', { name: 'Ana Teste', email, password: STRONG_PASSWORD });
  await post('/auth/email/verify', { email, password: STRONG_PASSWORD, code: mailer.lastCodeFor(email) });
}

describe('senhas vazadas', () => {
  it('recusa no cadastro, exista a conta ou não (a checagem não denuncia a conta)', async () => {
    const existing = uniqueEmail();
    await signUp(existing);

    const novo = await post('/auth/register', { name: 'Bia', email: uniqueEmail(), password: LEAKED });
    const repetido = await post('/auth/register', { name: 'Bia', email: existing, password: LEAKED });

    expect(novo.statusCode).toBe(422);
    expect(repetido.statusCode).toBe(422);
    expect(repetido.json()).toEqual(novo.json());
  });

  it('na redefinição, recusa sem gastar o código', async () => {
    const email = uniqueEmail();
    await signUp(email);
    await post('/auth/password/forgot', { email });
    const code = mailer.lastCodeFor(email);

    const leaked = await post('/auth/password/reset', { email, code, newPassword: LEAKED });
    expect(leaked.statusCode).toBe(422);
    expect(leaked.json().code).toBe('PASSWORD_BREACHED');

    const ok = await post('/auth/password/reset', { email, code, newPassword: 'outra-senha-segura-2027' });
    expect(ok.statusCode).toBe(204);
  });
});
