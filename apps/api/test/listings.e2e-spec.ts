import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { AuthTokens, Listing, Paginated } from '@weplace/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, InMemoryMailer, STRONG_PASSWORD, uniqueEmail } from './helpers';

let app: NestFastifyApplication;
let mailer: InMemoryMailer;
let token: string;

// Pontos reais em São Paulo para validar a busca por raio.
const PAULISTA = { latitude: -23.5614, longitude: -46.6559 };
const USP = { latitude: -23.5587, longitude: -46.7319 }; // ~7,7 km da Paulista
const CAMPINAS = { latitude: -22.9056, longitude: -47.0608 }; // ~85 km

function listing(title: string, point: { latitude: number; longitude: number }, priceCents: number) {
  return {
    title,
    description: 'Quarto mobiliado, contas inclusas.',
    address: 'Rua Exemplo, 100',
    city: 'São Paulo',
    state: 'SP',
    priceCents,
    availableFrom: '2027-02-01',
    ...point,
  };
}

beforeAll(async () => {
  ({ app, mailer } = await createTestApp());

  // Fluxo completo do critério de pronto: cadastro, confirmação e login.
  const email = uniqueEmail('anunciante');
  await app.inject({ method: 'POST', url: '/auth/register', payload: { name: 'Carla', email, password: STRONG_PASSWORD } });
  await app.inject({
    method: 'POST',
    url: '/auth/email/verify',
    payload: { email, password: STRONG_PASSWORD, code: mailer.lastCodeFor(email) },
  });
  const login = await app.inject({ method: 'POST', url: '/auth/login', payload: { email, password: STRONG_PASSWORD } });
  token = login.json<AuthTokens>().accessToken;
});

afterAll(async () => {
  await app.close();
});

function create(payload: object, auth = true) {
  return app.inject({
    method: 'POST',
    url: '/listings',
    payload,
    headers: auth ? { authorization: `Bearer ${token}` } : {},
  });
}

describe('anúncios de vagas', () => {
  it('faz login, cria uma vaga e a encontra na listagem', async () => {
    const created = await create(listing('Vaga perto da Paulista', PAULISTA, 120_000));
    expect(created.statusCode).toBe(201);
    const body = created.json<Listing>();
    expect(body).toMatchObject({ title: 'Vaga perto da Paulista', priceCents: 120_000, owner: { name: 'Carla' } });
    expect(body.latitude).toBeCloseTo(PAULISTA.latitude, 4);

    const list = await app.inject({ method: 'GET', url: '/listings?city=s%C3%A3o%20paulo' });
    expect(list.statusCode).toBe(200);
    expect(list.json<Paginated<Listing>>().items.map((l) => l.id)).toContain(body.id);

    const one = await app.inject({ method: 'GET', url: `/listings/${body.id}` });
    expect(one.json<Listing>().id).toBe(body.id);
  });

  it('busca por raio com PostGIS e ordena pela distância', async () => {
    await create(listing('Vaga na USP', USP, 90_000));
    await create(listing('Vaga em Campinas', CAMPINAS, 70_000));

    const res = await app.inject({
      method: 'GET',
      url: `/listings?lat=${PAULISTA.latitude}&lng=${PAULISTA.longitude}&radiusKm=10`,
    });
    const { items } = res.json<Paginated<Listing>>();
    const titles = items.map((l) => l.title);

    expect(titles).toContain('Vaga na USP');
    expect(titles).not.toContain('Vaga em Campinas');
    const distances = items.map((l) => l.distanceKm!);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(items.find((l) => l.title === 'Vaga na USP')!.distanceKm).toBeGreaterThan(7);
  });

  it('filtra por preço máximo', async () => {
    const res = await app.inject({ method: 'GET', url: '/listings?maxPriceCents=80000' });
    const { items } = res.json<Paginated<Listing>>();
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((l) => l.priceCents <= 80_000)).toBe(true);
  });

  it('exige login para anunciar', async () => {
    const res = await create(listing('Sem login', PAULISTA, 100_000), false);
    expect(res.statusCode).toBe(401);
  });

  it('valida a entrada', async () => {
    const res = await create({ ...listing('Inválida', PAULISTA, -5), state: 'XX' });
    expect(res.statusCode).toBe(400);
    const fields = res.json().errors.map((e: { field: string }) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['priceCents', 'state']));
  });

  it('exige lat e lng juntos e responde 404 para id inexistente', async () => {
    expect((await app.inject({ method: 'GET', url: '/listings?lat=-23.5' })).statusCode).toBe(400);
    const missing = await app.inject({ method: 'GET', url: '/listings/00000000-0000-4000-8000-000000000000' });
    expect(missing.statusCode).toBe(404);
  });
});
