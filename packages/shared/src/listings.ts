import { z } from 'zod';

export const BR_STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

export const latitude = z.number().min(-90).max(90);
export const longitude = z.number().min(-180).max(180);

export const createListingSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().max(2000).optional(),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  state: z.enum(BR_STATES),
  priceCents: z.number().int().positive().max(10_000_000),
  availableFrom: z.iso.date(),
  latitude,
  longitude,
});
export type CreateListingInput = z.infer<typeof createListingSchema>;

export const updateListingSchema = createListingSchema
  .partial()
  .refine((v) => (v.latitude === undefined) === (v.longitude === undefined), {
    message: 'Informe latitude e longitude juntas',
    path: ['latitude'],
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nada para atualizar' });
export type UpdateListingInput = z.infer<typeof updateListingSchema>;

export const listListingsQuerySchema = z
  .object({
    city: z.string().trim().min(2).max(100).optional(),
    maxPriceCents: z.coerce.number().int().positive().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().positive().max(50).default(5),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .refine((q) => (q.lat === undefined) === (q.lng === undefined), {
    message: 'Informe lat e lng juntos',
    path: ['lat'],
  });
export type ListListingsQuery = z.infer<typeof listListingsQuerySchema>;

export interface Listing {
  id: string;
  title: string;
  description: string | null;
  address: string;
  city: string;
  state: string;
  priceCents: number;
  availableFrom: string;
  latitude: number;
  longitude: number;
  owner: { id: string; name: string };
  distanceKm?: number;
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}
