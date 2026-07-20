import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ERP SaaS Multiempresa | Rodrigo Ferreira da Silva',
  description: 'ERP SaaS Multiempresa com IA — projeto de portfólio full stack.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
