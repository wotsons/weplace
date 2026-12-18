import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListProfilesQuery, Paginated, RoommateProfile, UpsertProfileInput } from '@weplace/shared';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

interface ProfileRow {
  user_id: string;
  name: string;
  bio: string | null;
  city: string;
  state: string;
  budget_max_cents: number;
  move_in_from: string;
  campus: string | null;
  latitude: number | null;
  longitude: number | null;
  cleanliness: number;
  noise_tolerance: number;
  guests_frequency: RoommateProfile['guestsFrequency'];
  schedule: RoommateProfile['schedule'];
  smoker: boolean;
  has_pets: boolean;
  accepts_pets: boolean;
  active: boolean;
  distance_km: number | null;
  updated_at: Date;
}

const SELECT_PROFILE = Prisma.sql`
  SELECT p.user_id, u.name, p.bio, p.city, p.state, p.budget_max_cents,
         to_char(p.move_in_from, 'YYYY-MM-DD') AS move_in_from, p.campus,
         ST_Y(p.location::geometry) AS latitude, ST_X(p.location::geometry) AS longitude,
         p.cleanliness, p.noise_tolerance, p.guests_frequency::text AS guests_frequency,
         p.schedule::text AS schedule, p.smoker, p.has_pets, p.accepts_pets, p.active, p.updated_at`;

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(userId: string, input: UpsertProfileInput): Promise<RoommateProfile> {
    const location =
      input.latitude === undefined || input.longitude === undefined
        ? Prisma.sql`NULL`
        : Prisma.sql`ST_SetSRID(ST_MakePoint(${input.longitude}, ${input.latitude}), 4326)::geography`;

    await this.prisma.$executeRaw`
      INSERT INTO roommate_profiles
        (user_id, bio, city, state, budget_max_cents, move_in_from, campus, location,
         cleanliness, noise_tolerance, guests_frequency, schedule, smoker, has_pets,
         accepts_pets, active, updated_at)
      VALUES
        (${userId}::uuid, ${input.bio ?? null}, ${input.city}, ${input.state}, ${input.budgetMaxCents},
         ${input.moveInFrom}::date, ${input.campus ?? null}, ${location},
         ${input.cleanliness}, ${input.noiseTolerance}, ${input.guestsFrequency}::"GuestsFrequency",
         ${input.schedule}::"Schedule", ${input.smoker}, ${input.hasPets}, ${input.acceptsPets},
         ${input.active}, now())
      ON CONFLICT (user_id) DO UPDATE SET
        bio = EXCLUDED.bio, city = EXCLUDED.city, state = EXCLUDED.state,
        budget_max_cents = EXCLUDED.budget_max_cents, move_in_from = EXCLUDED.move_in_from,
        campus = EXCLUDED.campus, location = EXCLUDED.location,
        cleanliness = EXCLUDED.cleanliness, noise_tolerance = EXCLUDED.noise_tolerance,
        guests_frequency = EXCLUDED.guests_frequency, schedule = EXCLUDED.schedule,
        smoker = EXCLUDED.smoker, has_pets = EXCLUDED.has_pets,
        accepts_pets = EXCLUDED.accepts_pets, active = EXCLUDED.active, updated_at = now()`;
    return this.findByUser(userId, { includeInactive: true });
  }

  async findByUser(userId: string, options: { includeInactive: boolean }): Promise<RoommateProfile> {
    const activeOnly = options.includeInactive ? Prisma.empty : Prisma.sql`AND p.active`;
    const rows = await this.prisma.$queryRaw<ProfileRow[]>`
      ${SELECT_PROFILE}, NULL::float8 AS distance_km
      FROM roommate_profiles p JOIN users u ON u.id = p.user_id
      WHERE p.user_id = ${userId}::uuid ${activeOnly}`;
    const row = rows[0];
    if (!row) throw new NotFoundException('Perfil não encontrado');
    return toProfile(row);
  }

  async remove(userId: string): Promise<void> {
    await this.prisma.roommateProfile.deleteMany({ where: { userId } });
  }

  async list(viewerId: string, query: ListProfilesQuery): Promise<Paginated<RoommateProfile>> {
    const conditions: Prisma.Sql[] = [Prisma.sql`p.active`, Prisma.sql`p.user_id <> ${viewerId}::uuid`];
    if (query.city) conditions.push(Prisma.sql`lower(p.city) = lower(${query.city})`);
    if (query.minBudgetCents) conditions.push(Prisma.sql`p.budget_max_cents >= ${query.minBudgetCents}`);

    const point =
      query.lat !== undefined && query.lng !== undefined
        ? Prisma.sql`ST_SetSRID(ST_MakePoint(${query.lng}, ${query.lat}), 4326)::geography`
        : null;
    if (point) conditions.push(Prisma.sql`ST_DWithin(p.location, ${point}, ${query.radiusKm * 1000})`);

    const where = Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`;
    const distance = point
      ? Prisma.sql`ST_Distance(p.location, ${point}) / 1000 AS distance_km`
      : Prisma.sql`NULL::float8 AS distance_km`;
    const orderBy = point ? Prisma.sql`ORDER BY distance_km ASC` : Prisma.sql`ORDER BY p.updated_at DESC`;
    const offset = (query.page - 1) * query.pageSize;

    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<ProfileRow[]>`
        ${SELECT_PROFILE}, ${distance}
        FROM roommate_profiles p JOIN users u ON u.id = p.user_id
        ${where} ${orderBy}
        LIMIT ${query.pageSize} OFFSET ${offset}`,
      this.prisma.$queryRaw<{ total: bigint }[]>`
        SELECT count(*) AS total FROM roommate_profiles p ${where}`,
    ]);

    return {
      items: rows.map(toProfile),
      page: query.page,
      pageSize: query.pageSize,
      total: Number(countRows[0]?.total ?? 0),
    };
  }
}

function toProfile(row: ProfileRow): RoommateProfile {
  return {
    userId: row.user_id,
    name: row.name,
    bio: row.bio,
    city: row.city,
    state: row.state,
    budgetMaxCents: row.budget_max_cents,
    moveInFrom: row.move_in_from,
    campus: row.campus,
    latitude: row.latitude,
    longitude: row.longitude,
    cleanliness: row.cleanliness,
    noiseTolerance: row.noise_tolerance,
    guestsFrequency: row.guests_frequency,
    schedule: row.schedule,
    smoker: row.smoker,
    hasPets: row.has_pets,
    acceptsPets: row.accepts_pets,
    active: row.active,
    ...(row.distance_km !== null && { distanceKm: Math.round(row.distance_km * 100) / 100 }),
    updatedAt: row.updated_at.toISOString(),
  };
}
