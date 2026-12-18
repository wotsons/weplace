import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { Paginated, RoommateProfile } from '@weplace/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, InMemoryMailer, signUpAndLogin } from './helpers';

let app: NestFastifyApplication;
let mailer: InMemoryMailer;

const USP = { latitude: -23.5587, longitude: -46.7319 };
const BUTANTA = { latitude: -23.5718, longitude: -46.7083 };
const CAMPINAS = { latitude: -22.9056, longitude: -47.0608 };

function profile(point: { latitude: number; longitude: number }, budgetMaxCents: number) {
  return {
    bio: 'Estudo de manhã, gosto de casa organizada.',
    city: 'São Paulo',
    state: 'SP',
    budgetMaxCents,
    moveInFrom: '2027-02-01',
    campus: 'USP Butantã',
    ...point,
    cleanliness: 4,
    noiseTolerance: 2,
    guestsFrequency: 'SOMETIMES',
    schedule: 'EARLY',
    smoker: false,
    hasPets: false,
    acceptsPets: true,
  };
}

function put(token: string, payload: object) {
  return app.inject({ method: 'PUT', url: '/me/profile', headers: { authorization: `Bearer ${token}` }, payload });
}

function get(token: string, url: string) {
  return app.inject({ method: 'GET', url, headers: { authorization: `Bearer ${token}` } });
}

beforeAll(async () => {
  ({ app, mailer } = await createTestApp());
});

afterAll(async () => {
  await app.close();
});

describe('perfis de quem procura colega', () => {
  it('cria, atualiza e lê o próprio perfil', async () => {
    const me = await signUpAndLogin(app, mailer, 'Lia');
    expect((await get(me.token, '/me/profile')).statusCode).toBe(404);

    const created = await put(me.token, profile(USP, 150_000));
    expect(created.statusCode).toBe(200);
    expect(created.json<RoommateProfile>()).toMatchObject({
      userId: me.userId,
      name: 'Lia',
      moveInFrom: '2027-02-01',
      guestsFrequency: 'SOMETIMES',
      active: true,
    });

    const updated = await put(me.token, { ...profile(USP, 180_000), latitude: undefined, longitude: undefined });
    expect(updated.json<RoommateProfile>()).toMatchObject({ budgetMaxCents: 180_000, latitude: null, longitude: null });
  });

  it('busca por raio, sem incluir o próprio perfil nem perfis inativos', async () => {
    const viewer = await signUpAndLogin(app, mailer, 'Quem Busca');
    await put(viewer.token, profile(USP, 150_000));

    const near = await signUpAndLogin(app, mailer, 'Perto');
    await put(near.token, profile(BUTANTA, 140_000));
    const far = await signUpAndLogin(app, mailer, 'Longe');
    await put(far.token, profile(CAMPINAS, 140_000));
    const hidden = await signUpAndLogin(app, mailer, 'Escondido');
    await put(hidden.token, { ...profile(BUTANTA, 140_000), active: false });

    const res = await get(viewer.token, `/profiles?lat=${USP.latitude}&lng=${USP.longitude}&radiusKm=5`);
    const ids = res.json<Paginated<RoommateProfile>>().items.map((p) => p.userId);

    expect(ids).toContain(near.userId);
    expect(ids).not.toContain(far.userId);
    expect(ids).not.toContain(hidden.userId);
    expect(ids).not.toContain(viewer.userId);

    expect((await get(viewer.token, `/profiles/${hidden.userId}`)).statusCode).toBe(404);
    expect((await get(viewer.token, `/profiles/${near.userId}`)).statusCode).toBe(200);
  });

  it('exige login e não expõe o e-mail', async () => {
    const anon = await app.inject({ method: 'GET', url: '/profiles' });
    expect(anon.statusCode).toBe(401);

    const viewer = await signUpAndLogin(app, mailer);
    const other = await signUpAndLogin(app, mailer, 'Discreta');
    await put(other.token, profile(BUTANTA, 120_000));
    const res = await get(viewer.token, `/profiles/${other.userId}`);
    expect(JSON.stringify(res.json())).not.toContain(other.email);
  });

  it('valida a escala de hábitos e remove o perfil', async () => {
    const me = await signUpAndLogin(app, mailer);
    const invalid = await put(me.token, { ...profile(USP, 100_000), cleanliness: 9 });
    expect(invalid.statusCode).toBe(400);

    await put(me.token, profile(USP, 100_000));
    const removed = await app.inject({
      method: 'DELETE',
      url: '/me/profile',
      headers: { authorization: `Bearer ${me.token}` },
    });
    expect(removed.statusCode).toBe(204);
    expect((await get(me.token, '/me/profile')).statusCode).toBe(404);
  });
});
