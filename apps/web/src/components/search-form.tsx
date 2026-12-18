'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ListingSearch } from '@weplace/shared';

export function SearchForm({ initial }: { initial: ListingSearch }) {
  const router = useRouter();
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const hasPoint = Boolean(initial.lat && initial.lng);

  function nearMe() {
    if (!('geolocation' in navigator)) {
      setGeoError('Seu navegador não informa a localização.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const params = new URLSearchParams({
          lat: coords.latitude.toFixed(5),
          lng: coords.longitude.toFixed(5),
          radiusKm: initial.radiusKm || '5',
        });
        if (initial.maxPrice) params.set('maxPrice', initial.maxPrice);
        router.push(`/?${params.toString()}`);
        setLocating(false);
      },
      () => {
        setGeoError('Não foi possível obter sua localização.');
        setLocating(false);
      },
    );
  }

  return (
    <form action="/" className="grid gap-3 rounded-lg border border-stone-200 bg-white p-4 sm:grid-cols-[1fr_10rem_auto]">
      <label className="text-sm">
        <span className="mb-1 block font-medium text-stone-700">Cidade</span>
        <input
          name="city"
          defaultValue={initial.city}
          placeholder="São Paulo"
          className="w-full rounded-md border border-stone-300 px-3 py-2"
        />
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-medium text-stone-700">Até (R$)</span>
        <input
          name="maxPrice"
          inputMode="decimal"
          defaultValue={initial.maxPrice}
          placeholder="1.500"
          className="w-full rounded-md border border-stone-300 px-3 py-2"
        />
      </label>
      {hasPoint && (
        <>
          <input type="hidden" name="lat" value={initial.lat} />
          <input type="hidden" name="lng" value={initial.lng} />
          <input type="hidden" name="radiusKm" value={initial.radiusKm} />
        </>
      )}
      <div className="flex items-end gap-2">
        <button type="submit" className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
          Buscar
        </button>
        <button
          type="button"
          onClick={nearMe}
          disabled={locating}
          className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50"
        >
          {locating ? 'Localizando…' : 'Perto de mim'}
        </button>
      </div>
      {geoError && <p className="text-sm text-red-700 sm:col-span-3">{geoError}</p>}
    </form>
  );
}
