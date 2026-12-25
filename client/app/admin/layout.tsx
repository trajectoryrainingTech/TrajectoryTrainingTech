import type { Metadata } from 'next';
import { SessionProvider } from '@/components/admin/session-provider';

/**
 * Admin root. Deliberately separated from the public site: it carries its own metadata,
 * is excluded from indexing entirely, and its chrome lives in the (app) group so the
 * sign-in screen never inherits a sidebar.
 */
export const metadata: Metadata = {
  title: { default: 'Content admin', template: '%s | Trajectory admin' },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
