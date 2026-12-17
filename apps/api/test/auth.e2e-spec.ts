import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { AuthTokens } from '@weplace/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, InMemoryMailer, STRONG_PASSWORD, uniqueEmail } from './helpers';

let app: NestFastifyApplication;
let mailer: InMemoryMailer;

beforeAll(async () => {
  ({ app, mailer } = await createTestApp());
});

afterAll(async () => {
  await app.close();
});

function post(url: string, payload?: object, headers: Record<string, string> = {}) {
  return app.inject({ method: 'POST', url, payload, headers });
}

/** Cadastra e confirma o e-mail; devolve a sessão aberta. */
async function signUp(email = uniqueEmail()): Promise<{ email: string; tokens: AuthTokens }> {
  await post('/auth/register', { name: 'Ana Teste', email, password: STRONG_PASSWORD });
  const res = await post('/auth/email/verify', {
    email,
    password: STRONG_PASSWORD,
    code: mailer.lastCodeFor(email),
  });
  expect(res.statusCode).toBe(200);
  return { email, tokens: res.json<AuthTokens>() };
}

describe('cadastro e confirmação de e-mail', () => {
  it('responde igual para e-mail novo e já cadastrado (sem enumeração)', async () => {
    const { email } = await signUp();
    const novo = await post('/auth/register', { name: 'Xavier', email: uniqueEmail(), password: STRONG_PASSWORD });
    const repetido = await post('/auth/register', { name: 'Xavier', email, password: 'outra-senha-qualquer-99' });

    expect(novo.statusCode).toBe(202);
    expect(repetido.statusCode).toBe(202);
    expect(repetido.json()).toEqual(novo.json());
    // O dono do e-mail é avisado, e a senha original continua valendo.
    expect(mailer.sent.at(-1)).toMatchObject({ to: email, subject: expect.stringMatching(/Tentativa de cadastro/) });
    expect((await post('/auth/login', { email, password: STRONG_PASSWORD })).statusCode).toBe(200);
  });

  it('não deixa entrar antes de confirmar o e-mail', async () => {
    const email = uniqueEmail();
    await post('/auth/register', { name: 'Bia', email, password: STRONG_PASSWORD });
    const res = await post('/auth/login', { email, password: STRONG_PASSWORD });
    expect(res.statusCode).toBe(403);
    expect(res.json().code).toBe('EMAIL_NOT_VERIFIED');
  });

  it('exige a senha junto com o código (evita tomada de conta antes do cadastro)', async () => {
    const email = uniqueEmail();
    await post('/auth/register', { name: 'Atacante', email, password: 'senha-do-atacante-123' });
    // A vítima se cadastra depois e redefine a senha pendente.
    await post('/auth/register', { name: 'Vítima', email, password: STRONG_PASSWORD });
    const code = mailer.lastCodeFor(email);

    const comSenhaAntiga = await post('/auth/email/verify', { email, password: 'senha-do-atacante-123', code });
    expect(comSenhaAntiga.statusCode).toBe(401);
  });

  it('rejeita senha curta com erro de validação por campo', async () => {
    const res = await post('/auth/register', { name: 'C', email: uniqueEmail(), password: 'curta' });
    expect(res.statusCode).toBe(400);
    expect(res.json().errors.map((e: { field: string }) => e.field)).toContain('password');
  });

  it('limita quantos códigos uma conta recebe (pedir outro não zera as tentativas)', async () => {
    const email = uniqueEmail();
    await post('/auth/register', { name: 'Eva', email, password: STRONG_PASSWORD });
    for (let i = 0; i < 5; i++) {
      const res = await post('/auth/email/resend', { email });
      expect(res.statusCode).toBe(202); // resposta igual, com ou sem envio
    }
    // 1 do cadastro + 2 reenvios: o teto padrão é 3 por hora.
    expect(mailer.sent.filter((m) => m.to === email)).toHaveLength(3);
  });

  it('invalida o código após o limite de tentativas', async () => {
    const email = uniqueEmail();
    await post('/auth/register', { name: 'Davi', email, password: STRONG_PASSWORD });
    const code = mailer.lastCodeFor(email);
    const wrong = code === '000000' ? '111111' : '000000';

    for (let i = 0; i < 5; i++) {
      await post('/auth/email/verify', { email, password: STRONG_PASSWORD, code: wrong });
    }
    const res = await post('/auth/email/verify', { email, password: STRONG_PASSWORD, code });
    expect(res.statusCode).toBe(401);
  });
});

describe('login e sessão', () => {
  it('mensagem genérica para conta inexistente e senha errada', async () => {
    const { email } = await signUp();
    const inexistente = await post('/auth/login', { email: uniqueEmail(), password: STRONG_PASSWORD });
    const senhaErrada = await post('/auth/login', { email, password: 'senha-errada-mas-longa' });

    expect(inexistente.statusCode).toBe(401);
    expect(senhaErrada.statusCode).toBe(401);
    expect(inexistente.json().message).toBe(senhaErrada.json().message);
  });

  it('bloqueia a conta sem revelar que ela existe, e a redefinição de senha libera', async () => {
    const { email } = await signUp();
    const ghost = uniqueEmail('inexistente');
    for (let i = 0; i < 3; i++) {
      await post('/auth/login', { email, password: 'senha-errada-mas-longa' });
      await post('/auth/login', { email: ghost, password: 'senha-errada-mas-longa' });
    }

    // Nem a senha certa entra durante o bloqueio...
    const locked = await post('/auth/login', { email, password: STRONG_PASSWORD });
    const missing = await post('/auth/login', { email: ghost, password: STRONG_PASSWORD });
    // ...e a resposta é idêntica à de uma conta que não existe.
    expect(locked.statusCode).toBe(401);
    expect(locked.json()).toEqual(missing.json());

    await post('/auth/password/forgot', { email });
    const newPassword = 'senha-nova-depois-do-bloqueio-1';
    await post('/auth/password/reset', { email, code: mailer.lastCodeFor(email), newPassword });
    expect((await post('/auth/login', { email, password: newPassword })).statusCode).toBe(200);
  });

  it('acessa /me com o access token e rejeita token adulterado', async () => {
    const { email, tokens } = await signUp();
    const me = await app.inject({
      method: 'GET',
      url: '/me',
      headers: { authorization: `Bearer ${tokens.accessToken}` },
    });
    expect(me.statusCode).toBe(200);
    expect(me.json()).toMatchObject({ email, emailVerified: true });

    const tampered = tokens.accessToken.slice(0, -2) + (tokens.accessToken.endsWith('A') ? 'BB' : 'AA');
    const bad = await app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${tampered}` } });
    expect(bad.statusCode).toBe(401);
  });
});

describe('refresh token', () => {
  it('rotaciona a cada uso', async () => {
    const { tokens } = await signUp();
    const res = await post('/auth/refresh', { refreshToken: tokens.refreshToken });
    expect(res.statusCode).toBe(200);
    expect(res.json().refreshToken).not.toBe(tokens.refreshToken);
  });

  it('detecta reuso e derruba a família inteira', async () => {
    const { tokens } = await signUp();
    const first = await post('/auth/refresh', { refreshToken: tokens.refreshToken });
    const rotated = first.json<AuthTokens>().refreshToken;

    // O token antigo reaparece (vazou): revoga tudo.
    const reuse = await post('/auth/refresh', { refreshToken: tokens.refreshToken });
    expect(reuse.statusCode).toBe(401);

    const legit = await post('/auth/refresh', { refreshToken: rotated });
    expect(legit.statusCode).toBe(401);

    const prisma = app.get(PrismaService);
    const events = await prisma.authEvent.count({ where: { type: 'REFRESH_REUSE_DETECTED' } });
    expect(events).toBeGreaterThan(0);
  });

  it('no cliente web usa cookie httpOnly e não expõe o token no corpo', async () => {
    const email = uniqueEmail();
    await signUp(email);
    const login = await post('/auth/login', { email, password: STRONG_PASSWORD }, { 'x-client-type': 'web' });

    expect(login.json().refreshToken).toBeUndefined();
    const cookie = login.cookies.find((c) => c.name === 'wp_rt');
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Strict', path: '/auth' });

    // Como o navegador faz: só o cookie, sem corpo nem content-type.
    const refresh = await app.inject({
      method: 'POST',
      url: '/auth/refresh',
      headers: { 'x-client-type': 'web' },
      cookies: { wp_rt: cookie!.value },
    });
    expect(refresh.statusCode).toBe(200);
    const rotated = refresh.cookies.find((c) => c.name === 'wp_rt')!.value;

    const logout = await app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: { 'x-client-type': 'web' },
      cookies: { wp_rt: rotated },
    });
    expect(logout.statusCode).toBe(204);
    const after = await app.inject({ method: 'POST', url: '/auth/refresh', cookies: { wp_rt: rotated } });
    expect(after.statusCode).toBe(401);
  });

  it('logout encerra a sessão', async () => {
    const { tokens } = await signUp();
    const out = await post('/auth/logout', { refreshToken: tokens.refreshToken });
    expect(out.statusCode).toBe(204);
    const res = await post('/auth/refresh', { refreshToken: tokens.refreshToken });
    expect(res.statusCode).toBe(401);
  });
});

describe('redefinição de senha', () => {
  it('troca a senha e encerra todas as sessões abertas', async () => {
    const { email, tokens } = await signUp();
    await post('/auth/password/forgot', { email });
    const newPassword = 'outra-senha-bem-longa-77';

    const reset = await post('/auth/password/reset', { email, code: mailer.lastCodeFor(email), newPassword });
    expect(reset.statusCode).toBe(204);

    expect((await post('/auth/refresh', { refreshToken: tokens.refreshToken })).statusCode).toBe(401);
    expect((await post('/auth/login', { email, password: STRONG_PASSWORD })).statusCode).toBe(401);
    expect((await post('/auth/login', { email, password: newPassword })).statusCode).toBe(200);
  });

  it('responde igual para e-mail inexistente', async () => {
    const res = await post('/auth/password/forgot', { email: uniqueEmail('ninguem') });
    expect(res.statusCode).toBe(202);
  });
});

describe('exclusão de conta', () => {
  it('exige a senha e apaga os dados', async () => {
    const { tokens } = await signUp();
    const auth = { authorization: `Bearer ${tokens.accessToken}` };

    const wrong = await app.inject({ method: 'DELETE', url: '/me', headers: auth, payload: { password: 'errada' } });
    expect(wrong.statusCode).toBe(401);

    const ok = await app.inject({ method: 'DELETE', url: '/me', headers: auth, payload: { password: STRONG_PASSWORD } });
    expect(ok.statusCode).toBe(204);

    expect((await app.inject({ method: 'GET', url: '/me', headers: auth })).statusCode).toBe(404);
    expect((await post('/auth/refresh', { refreshToken: tokens.refreshToken })).statusCode).toBe(401);
  });
});
