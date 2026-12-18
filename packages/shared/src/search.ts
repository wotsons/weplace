import { reaisToCents } from './format';

export type SearchParams = Record<string, string | string[] | undefined>;

export interface ListingSearch {
  city: string;
  maxPrice: string;
  lat: string;
  lng: string;
  radiusKm: string;
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

export function readSearch(params: SearchParams): ListingSearch {
  return {
    city: first(params.city),
    maxPrice: first(params.maxPrice),
    lat: first(params.lat),
    lng: first(params.lng),
    radiusKm: first(params.radiusKm),
  };
}

export function toListingsQuery(search: ListingSearch, page = 1): string {
  const query: [string, string][] = [['page', String(page)]];
  if (search.city.length >= 2) query.push(['city', search.city]);

  const maxPriceCents = reaisToCents(search.maxPrice);
  if (maxPriceCents) query.push(['maxPriceCents', String(maxPriceCents)]);

  const lat = Number(search.lat);
  const lng = Number(search.lng);
  if (search.lat && search.lng && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    query.push(['lat', String(lat)], ['lng', String(lng)]);
    const radius = Number(search.radiusKm);
    if (radius > 0 && radius <= 50) query.push(['radiusKm', String(radius)]);
  }
  return query.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
}
