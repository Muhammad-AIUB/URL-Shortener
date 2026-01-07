import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'URL Shortener',
  description: 'A modern URL shortener dashboard',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <main className="min-h-screen flex justify-center">
          <div className="w-full max-w-6xl px-6 py-10">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
