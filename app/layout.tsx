import './globals.css';
import Link from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-6xl gap-4 p-4 text-sm">
            <Link href="/">Dashboard</Link>
            <Link href="/evidence">Expediente</Link>
            <Link href="/gaps">Brechas</Link>
            <Link href="/capa">CAPA</Link>
            <Link href="/audit">Audit Mode</Link>
            <Link href="/copilot">Copilot</Link>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl p-6">{children}</main>
      </body>
    </html>
  );
}
