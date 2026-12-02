import type { Metadata } from 'next';
import './styles.css';

export const metadata: Metadata = { title: 'Stillword — Your private journal', description: 'A quiet place to keep your thoughts.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
