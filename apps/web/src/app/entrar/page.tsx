'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Field, FormError, inputClass, SubmitButton, errorState } from '@/components/form';
import { ApiError } from '@/lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setUnverified(false);
    try {
      await login(email, password);
      router.push('/');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_VERIFIED') setUnverified(true);
      setError(errorState(err).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Entrar</h1>
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
        <FormError message={error} />
        {unverified && (
          <Link href={`/cadastro?confirmar=${encodeURIComponent(email)}`} className="block text-sm text-brand-700 underline">
            Confirmar meu e-mail agora
          </Link>
        )}
        <Field label="E-mail">
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Senha">
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </Field>
        <SubmitButton busy={busy}>Entrar</SubmitButton>
      </form>
      <p className="text-center text-sm text-stone-600">
        Ainda não tem conta?{' '}
        <Link href="/cadastro" className="text-brand-700 underline">
          Criar conta
        </Link>
      </p>
    </div>
  );
}
