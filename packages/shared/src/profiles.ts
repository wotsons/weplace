import { z } from 'zod';
import { BR_STATES, latitude, longitude } from './listings';

export const GUESTS_FREQUENCY = ['RARELY', 'SOMETIMES', 'OFTEN'] as const;
export const SCHEDULE = ['EARLY', 'FLEXIBLE', 'LATE'] as const;

const scale = z.number().int().min(1).max(5);

export const upsertProfileSchema = z
  .object({
    bio: z.string().trim().max(1000).optional(),
    city: z.string().trim().min(2).max(100),
    state: z.enum(BR_STATES),
    budgetMaxCents: z.number().int().positive().max(10_000_000),
    moveInFrom: z.iso.date(),
    campus: z.string().trim().min(2).max(120).optional(),
    latitude: latitude.optional(),
    longitude: longitude.optional(),
    cleanliness: scale,
    noiseTolerance: scale,
    guestsFrequency: z.enum(GUESTS_FREQUENCY),
    schedule: z.enum(SCHEDULE),
    smoker: z.boolean(),
    hasPets: z.boolean(),
    acceptsPets: z.boolean(),
    active: z.boolean().default(true),
  })
  .refine((v) => (v.latitude === undefined) === (v.longitude === undefined), {
    message: 'Informe latitude e longitude juntas',
    path: ['latitude'],
  });
export type UpsertProfileInput = z.infer<typeof upsertProfileSchema>;

export const listProfilesQuerySchema = z
  .object({
    city: z.string().trim().min(2).max(100).optional(),
    minBudgetCents: z.coerce.number().int().positive().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().positive().max(50).default(10),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .refine((q) => (q.lat === undefined) === (q.lng === undefined), {
    message: 'Informe lat e lng juntos',
    path: ['lat'],
  });
export type ListProfilesQuery = z.infer<typeof listProfilesQuerySchema>;

export interface RoommateProfile {
  userId: string;
  name: string;
  bio: string | null;
  city: string;
  state: string;
  budgetMaxCents: number;
  moveInFrom: string;
  campus: string | null;
  latitude: number | null;
  longitude: number | null;
  cleanliness: number;
  noiseTolerance: number;
  guestsFrequency: (typeof GUESTS_FREQUENCY)[number];
  schedule: (typeof SCHEDULE)[number];
  smoker: boolean;
  hasPets: boolean;
  acceptsPets: boolean;
  active: boolean;
  distanceKm?: number;
  updatedAt: string;
}
