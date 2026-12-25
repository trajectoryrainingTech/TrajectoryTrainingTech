import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import { ToastProvider } from '@/components/ui/toast';
import { JsonLd } from '@/components/site/json-ld';
import { organizationJsonLd } from '@/lib/seo';
import { site } from '@trajectory/shared';
import './globals.css';

/** Fraunces carries the headlines; Inter does everything else. */
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fraunces',
  axes: ['opsz'],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s | ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.shortName,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  formatDetection: { telephone: true, address: false, email: true },
  openGraph: {
    type: 'website',
    locale: site.locale,
    siteName: site.name,
    url: site.url,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
  twitter: { card: 'summary_large_image' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  // The palette is a deliberately light editorial one (see `colorScheme: 'light'` below).
  // Forced-dark extensions (Dark Reader, etc.) must leave it alone, or they repaint the
  // #dadada bands to near-black and break contrast.
  other: { 'darkreader-lock': 'true' },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-icon.svg' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FAF9F6',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh bg-surface">
        <JsonLd data={organizationJsonLd('Organization')} />
        <a
          href="#main"
          className="sr-only-focusable absolute left-4 top-4 z-[70] rounded-sm bg-navy px-4 py-2 text-sm text-white"
        >
          Skip to content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
