import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  CreateListingInput,
  ListListingsQuery,
  Listing,
  Paginated,
  UpdateListingInput,
} from '@weplace/shared';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

interface ListingRow {
  id: string;
  title: string;
  description: string | null;
  address: string;
  city: string;
  state: string;
  price_cents: number;
  available_from: string;
  latitude: number;
  longitude: number;
  owner_id: string;
  owner_name: string;
  distance_km: number | null;
  created_at: Date;
}

const SELECT_LISTING = Prisma.sql`
  SELECT l.id, l.title, l.description, l.address, l.city, l.state, l.price_cents,
         to_char(l.available_from, 'YYYY-MM-DD') AS available_from, l.created_at,
         ST_Y(l.location::geometry) AS latitude,
         ST_X(l.location::geometry) AS longitude,
         u.id AS owner_id, u.name AS owner_name`;

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerId: string, input: CreateListingInput): Promise<Listing> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      INSERT INTO listings
        (id, owner_id, title, description, address, city, state, price_cents,
         available_from, location, updated_at)
      VALUES
        (gen_random_uuid(), ${ownerId}::uuid, ${input.title}, ${input.description ?? null},
         ${input.address}, ${input.city}, ${input.state}, ${input.priceCents},
         ${input.availableFrom}::date,
         ST_SetSRID(ST_MakePoint(${input.longitude}, ${input.latitude}), 4326)::geography,
         now())
      RETURNING id`;
    return this.findById(rows[0]!.id);
  }

  async findById(id: string): Promise<Listing> {
    const rows = await this.prisma.$queryRaw<ListingRow[]>`
      ${SELECT_LISTING}, NULL::float8 AS distance_km
      FROM listings l JOIN users u ON u.id = l.owner_id
      WHERE l.id = ${id}::uuid`;
    const row = rows[0];
    if (!row) throw new NotFoundException('Anúncio não encontrado');
    return toListing(row);
  }

  async update(id: string, userId: string, input: UpdateListingInput): Promise<Listing> {
    await this.assertOwner(id, userId);

    const columns: Record<string, Prisma.Sql | undefined> = {
      title: input.title === undefined ? undefined : Prisma.sql`${input.title}`,
      description: input.description === undefined ? undefined : Prisma.sql`${input.description}`,
      address: input.address === undefined ? undefined : Prisma.sql`${input.address}`,
      city: input.city === undefined ? undefined : Prisma.sql`${input.city}`,
      state: input.state === undefined ? undefined : Prisma.sql`${input.state}`,
      price_cents: input.priceCents === undefined ? undefined : Prisma.sql`${input.priceCents}`,
      available_from:
        input.availableFrom === undefined ? undefined : Prisma.sql`${input.availableFrom}::date`,
      location:
        input.latitude === undefined || input.longitude === undefined
          ? undefined
          : Prisma.sql`ST_SetSRID(ST_MakePoint(${input.longitude}, ${input.latitude}), 4326)::geography`,
    };
    const assignments = Object.entries(columns)
      .filter((entry): entry is [string, Prisma.Sql] => entry[1] !== undefined)
      .map(([column, value]) => Prisma.sql`${Prisma.raw(column)} = ${value}`);

    await this.prisma.$executeRaw`
      UPDATE listings SET ${Prisma.join(assignments, ', ')}, updated_at = now()
      WHERE id = ${id}::uuid`;
    return this.findById(id);
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.assertOwner(id, userId);
    await this.prisma.listing.delete({ where: { id } });
  }

  private async assertOwner(id: string, userId: string): Promise<void> {
    const listing = await this.prisma.listing.findUnique({ where: { id }, select: { ownerId: true } });
    if (!listing) throw new NotFoundException('Anúncio não encontrado');
    if (listing.ownerId !== userId) throw new ForbiddenException('Só o dono pode alterar o anúncio');
  }

  async list(query: ListListingsQuery): Promise<Paginated<Listing>> {
    const conditions: Prisma.Sql[] = [];
    if (query.city) conditions.push(Prisma.sql`lower(l.city) = lower(${query.city})`);
    if (query.maxPriceCents) conditions.push(Prisma.sql`l.price_cents <= ${query.maxPriceCents}`);

    const hasPoint = query.lat !== undefined && query.lng !== undefined;
    const point = hasPoint
      ? Prisma.sql`ST_SetSRID(ST_MakePoint(${query.lng}, ${query.lat}), 4326)::geography`
      : null;
    if (point) conditions.push(Prisma.sql`ST_DWithin(l.location, ${point}, ${query.radiusKm * 1000})`);

    const where = conditions.length ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}` : Prisma.empty;
    const distance = point
      ? Prisma.sql`ST_Distance(l.location, ${point}) / 1000 AS distance_km`
      : Prisma.sql`NULL::float8 AS distance_km`;
    const orderBy = point ? Prisma.sql`ORDER BY distance_km ASC` : Prisma.sql`ORDER BY l.created_at DESC`;
    const offset = (query.page - 1) * query.pageSize;

    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<ListingRow[]>`
        ${SELECT_LISTING}, ${distance}
        FROM listings l JOIN users u ON u.id = l.owner_id
        ${where} ${orderBy}
        LIMIT ${query.pageSize} OFFSET ${offset}`,
      this.prisma.$queryRaw<{ total: bigint }[]>`
        SELECT count(*) AS total FROM listings l ${where}`,
    ]);

    return {
      items: rows.map(toListing),
      page: query.page,
      pageSize: query.pageSize,
      total: Number(countRows[0]?.total ?? 0),
    };
  }
}

function toListing(row: ListingRow): Listing {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    address: row.address,
    city: row.city,
    state: row.state,
    priceCents: row.price_cents,
    availableFrom: row.available_from,
    latitude: row.latitude,
    longitude: row.longitude,
    owner: { id: row.owner_id, name: row.owner_name },
    ...(row.distance_km !== null && { distanceKm: Math.round(row.distance_km * 100) / 100 }),
    createdAt: row.created_at.toISOString(),
  };
}
