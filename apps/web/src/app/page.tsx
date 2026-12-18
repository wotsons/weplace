import type { Listing, Paginated } from '@weplace/shared';
import Link from 'next/link';
import { ListingCard } from '@/components/listing-card';
import { SearchForm } from '@/components/search-form';
import { api } from '@/lib/api';
import { readSearch, toListingsQuery, type SearchParams } from '@/lib/search';

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const search = readSearch(params);
  const page = Math.max(1, Number(params.page) || 1);

  let result: Paginated<Listing> | null = null;
  try {
    result = await api<Paginated<Listing>>(`/listings?${toListingsQuery(search, page)}`, { cache: 'no-store' });
  } catch {
    result = null;
  }

  const totalPages = result ? Math.ceil(result.total / result.pageSize) : 0;
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(search)) if (value) next.set(key, value);
    next.set('page', String(target));
    return `/?${next.toString()}`;
  };

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-stone-900">Vagas para dividir moradia</h1>
        <p className="mt-1 text-stone-600">Quartos em apartamentos que já existem, perto de onde você estuda ou trabalha.</p>
      </section>

      <SearchForm initial={search} />

      {!result ? (
        <p className="rounded-md bg-red-50 p-4 text-red-800">Não foi possível carregar as vagas agora. Tente de novo em instantes.</p>
      ) : result.items.length === 0 ? (
        <p className="rounded-md bg-white p-6 text-center text-stone-600">Nenhuma vaga encontrada com esses filtros.</p>
      ) : (
        <>
          <p className="text-sm text-stone-500">
            {result.total} {result.total === 1 ? 'vaga encontrada' : 'vagas encontradas'}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {result.items.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav className="flex justify-center gap-4 text-sm">
              {page > 1 && <Link href={pageHref(page - 1)}>← Anterior</Link>}
              <span className="text-stone-500">
                Página {page} de {totalPages}
              </span>
              {page < totalPages && <Link href={pageHref(page + 1)}>Próxima →</Link>}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
