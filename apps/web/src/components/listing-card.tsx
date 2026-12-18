import type { Listing } from '@weplace/shared';
import Link from 'next/link';
import { formatDate, formatPrice } from '@/lib/format';

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/anuncios/${listing.id}`}
      className="block rounded-lg border border-stone-200 bg-white p-4 transition hover:border-brand-600 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-semibold text-stone-900">{listing.title}</h2>
        <span className="whitespace-nowrap font-semibold text-brand-700">{formatPrice(listing.priceCents)}</span>
      </div>
      <p className="mt-1 text-sm text-stone-600">
        {listing.city}, {listing.state}
        {listing.distanceKm !== undefined && ` · ${listing.distanceKm.toLocaleString('pt-BR')} km`}
      </p>
      <p className="mt-2 text-sm text-stone-500">Disponível a partir de {formatDate(listing.availableFrom)}</p>
    </Link>
  );
}
