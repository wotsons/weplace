'use client';

import { BR_STATES, createListingSchema, type Listing } from '@weplace/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Field, FormError, inputClass, SubmitButton, errorState } from '@/components/form';
import { api } from '@/lib/api';
import { reaisToCents } from '@/lib/format';

export default function NewListingPage() {
  const { status, accessToken } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    state: 'SP',
    price: '',
    availableFrom: '',
    latitude: '',
    longitude: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  if (status === 'loading') return null;
  if (status === 'anonymous') {
    return (
      <p className="rounded-lg bg-white p-6 text-center">
        <Link href="/entrar" className="text-brand-700 underline">
          Entre na sua conta
        </Link>{' '}
        para anunciar uma vaga.
      </p>
    );
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  function fillMyLocation() {
    navigator.geolocation.getCurrentPosition(({ coords }) =>
      setForm((current) => ({
        ...current,
        latitude: coords.latitude.toFixed(6),
        longitude: coords.longitude.toFixed(6),
      })),
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setFields({});

    const parsed = createListingSchema.safeParse({
      title: form.title,
      description: form.description || undefined,
      address: form.address,
      city: form.city,
      state: form.state,
      priceCents: reaisToCents(form.price),
      availableFrom: form.availableFrom,
      latitude: form.latitude === '' ? undefined : Number(form.latitude),
      longitude: form.longitude === '' ? undefined : Number(form.longitude),
    });
    if (!parsed.success) {
      setFields(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), 'Valor inválido'])));
      setError('Confira os campos destacados.');
      return;
    }

    setBusy(true);
    try {
      const listing = await api<Listing>('/listings', { method: 'POST', token: accessToken ?? undefined, body: parsed.data });
      router.push(`/anuncios/${listing.id}`);
    } catch (err) {
      const state = errorState(err);
      setError(state.message);
      setFields(state.fields);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Anunciar uma vaga</h1>
      <form onSubmit={submit} className="grid gap-4 rounded-lg border border-stone-200 bg-white p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormError message={error} />
        </div>
        <div className="sm:col-span-2">
          <Field label="Título" error={fields.title}>
            <input value={form.title} onChange={set('title')} placeholder="Quarto mobiliado perto da USP" className={inputClass} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Descrição" error={fields.description}>
            <textarea value={form.description} onChange={set('description')} rows={4} className={inputClass} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Endereço" error={fields.address}>
            <input value={form.address} onChange={set('address')} className={inputClass} />
          </Field>
        </div>
        <Field label="Cidade" error={fields.city}>
          <input value={form.city} onChange={set('city')} className={inputClass} />
        </Field>
        <Field label="Estado" error={fields.state}>
          <select value={form.state} onChange={set('state')} className={inputClass}>
            {BR_STATES.map((uf) => (
              <option key={uf}>{uf}</option>
            ))}
          </select>
        </Field>
        <Field label="Valor mensal (R$)" error={fields.priceCents}>
          <input inputMode="decimal" value={form.price} onChange={set('price')} placeholder="1.200" className={inputClass} />
        </Field>
        <Field label="Disponível a partir de" error={fields.availableFrom}>
          <input type="date" value={form.availableFrom} onChange={set('availableFrom')} className={inputClass} />
        </Field>
        <Field label="Latitude" error={fields.latitude}>
          <input inputMode="decimal" value={form.latitude} onChange={set('latitude')} className={inputClass} />
        </Field>
        <Field label="Longitude" error={fields.longitude}>
          <input inputMode="decimal" value={form.longitude} onChange={set('longitude')} className={inputClass} />
        </Field>
        <div className="sm:col-span-2">
          <button type="button" onClick={fillMyLocation} className="text-sm text-brand-700 underline">
            Usar minha localização atual
          </button>
        </div>
        <div className="sm:col-span-2">
          <SubmitButton busy={busy}>Publicar anúncio</SubmitButton>
        </div>
      </form>
    </div>
  );
}
