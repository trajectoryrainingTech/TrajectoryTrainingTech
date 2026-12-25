import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { getPublicSiteSettings, getSocialChannels } from '@/lib/content';

/** Public shell: header, main, footer. Admin routes live in a separate group. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [channels, settings] = await Promise.all([getSocialChannels(), getPublicSiteSettings()]);

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter channels={channels} settings={settings} />
    </div>
  );
}
