import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gerador de Certificados NR - DS Med',
  description: 'Geração de certificados para treinamentos ocupacionais',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
