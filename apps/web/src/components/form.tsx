import { ApiError } from '@/lib/api';

export const inputClass = 'w-full rounded-md border border-stone-300 px-3 py-2';

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-stone-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-red-700">{error}</span>}
    </label>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full rounded-md bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-50"
    >
      {busy ? 'Aguarde…' : children}
    </button>
  );
}

export function FormError({ message }: { message: string | null }) {
  return message ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{message}</p> : null;
}

export function errorState(error: unknown): { message: string; fields: Record<string, string> } {
  if (error instanceof ApiError) {
    const fields = Object.fromEntries(error.fields.map((f) => [f.field, f.message]));
    return { message: error.fields.length ? 'Confira os campos destacados.' : error.message, fields };
  }
  return { message: 'Não foi possível falar com o servidor. Tente de novo.', fields: {} };
}
