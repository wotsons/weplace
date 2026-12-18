import type { Metadata } from 'next';
import { AuthProvider } from '@/components/auth-provider';
import { Header } from '@/components/header';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'WePlace: vagas e colegas para dividir moradia', template: '%s | WePlace' },
  description: 'Encontre vagas em apartamentos e pessoas para dividir moradia perto da sua faculdade.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <AuthProvider>
          <Header />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
