import type { Listing } from '@weplace/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getListing = cache(async (id: string): Promise<Listing> => {
  if (!UUID.test(id)) notFound();
  try {
    return await api<Listing>(`/listings/${id}`, { cache: 'no-store' });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getListing((await params).id);
  const summary = `${formatPrice(listing.priceCents)} em ${listing.city}, ${listing.state}`;
  return {
    title: listing.title,
    description: listing.description ? `${summary}. ${listing.description.slice(0, 140)}` : summary,
    openGraph: { title: listing.title, description: summary, type: 'website', locale: 'pt_BR' },
  };
}

export default async function ListingPage({ params }: Props) {
  const listing = await getListing((await params).id);

  return (
    <article className="space-y-6 rounded-lg border border-stone-200 bg-white p-6">
      <header className="space-y-1">
        <p className="text-sm text-stone-500">
          {listing.city}, {listing.state}
        </p>
        <h1 className="text-2xl font-bold text-stone-900">{listing.title}</h1>
        <p className="text-xl font-semibold text-brand-700">{formatPrice(listing.priceCents)} por mês</p>
      </header>

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-medium text-stone-700">Endereço</dt>
          <dd className="text-stone-600">{listing.address}</dd>
        </div>
        <div>
          <dt className="font-medium text-stone-700">Disponível a partir de</dt>
          <dd className="text-stone-600">{formatDate(listing.availableFrom)}</dd>
        </div>
        <div>
          <dt className="font-medium text-stone-700">Anunciado por</dt>
          <dd className="text-stone-600">{listing.owner.name}</dd>
        </div>
      </dl>

      {listing.description && <p className="whitespace-pre-line text-stone-700">{listing.description}</p>}
    </article>
  );
}
