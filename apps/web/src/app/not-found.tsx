import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="space-y-3 py-16 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-stone-600">O anúncio pode ter sido removido.</p>
      <Link href="/" className="text-brand-700 underline">
        Voltar para a busca
      </Link>
    </div>
  );
}
