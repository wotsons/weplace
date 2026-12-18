'use client';

import { PASSWORD_MIN_LENGTH } from '@weplace/shared';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Field, FormError, inputClass, SubmitButton, errorState } from '@/components/form';

function RegisterForm() {
  const { register, verifyEmail } = useAuth();
  const router = useRouter();
  const pendingEmail = useSearchParams().get('confirmar');

  const [step, setStep] = useState<'dados' | 'codigo'>(pendingEmail ? 'codigo' : 'dados');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(pendingEmail ?? '');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await action();
    } catch (err) {
      const state = errorState(err);
      setError(state.message);
      setFields(state.fields);
    } finally {
      setBusy(false);
    }
  }

  if (step === 'codigo') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(async () => {
            await verifyEmail(email, code, password);
            router.push('/');
          });
        }}
        className="space-y-4 rounded-lg border border-stone-200 bg-white p-6"
      >
        <p className="text-sm text-stone-600">
          Enviamos um código de 6 dígitos para <strong>{email || 'seu e-mail'}</strong>. Ele vale por 10 minutos.
        </p>
        <FormError message={error} />
        {!pendingEmail ? null : (
          <Field label="E-mail">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </Field>
        )}
        <Field label="Código" error={fields.code}>
          <input
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className={`${inputClass} tracking-[0.5em]`}
          />
        </Field>
        {pendingEmail && (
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
        )}
        <SubmitButton busy={busy}>Confirmar e entrar</SubmitButton>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => {
          await register(name, email, password);
          setStep('codigo');
        });
      }}
      className="space-y-4 rounded-lg border border-stone-200 bg-white p-6"
    >
      <FormError message={error} />
      <Field label="Nome" error={fields.name}>
        <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </Field>
      <Field label="E-mail" error={fields.email}>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </Field>
      <Field label={`Senha (mínimo ${PASSWORD_MIN_LENGTH} caracteres)`} error={fields.password}>
        <input
          type="password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <SubmitButton busy={busy}>Criar conta</SubmitButton>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Criar conta</h1>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
