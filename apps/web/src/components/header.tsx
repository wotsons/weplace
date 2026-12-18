'use client';

import Link from 'next/link';
import { useAuth } from './auth-provider';

export function Header() {
  const { status, user, logout } = useAuth();

  return (
    <header className="border-b border-stone-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-700">
          WePlace
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/anunciar" className="rounded-md bg-brand-600 px-3 py-1.5 font-medium text-white hover:bg-brand-700">
            Anunciar vaga
          </Link>
          {status === 'authenticated' && user ? (
            <>
              <span className="text-stone-600">Olá, {user.name.split(' ')[0]}</span>
              <button type="button" onClick={() => void logout()} className="text-stone-600 hover:text-stone-900">
                Sair
              </button>
            </>
          ) : status === 'anonymous' ? (
            <>
              <Link href="/entrar" className="text-stone-700 hover:text-stone-900">
                Entrar
              </Link>
              <Link href="/cadastro" className="text-stone-700 hover:text-stone-900">
                Criar conta
              </Link>
            </>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
