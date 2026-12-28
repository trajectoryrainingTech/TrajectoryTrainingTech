import { Outlet } from 'react-router-dom';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import {
  defaultSiteSettings,
  defaultSocialChannels,
  getPublicSiteSettings,
  getSocialChannels,
} from '@/lib/content';
import { useAsyncData } from '@/lib/use-async';

/**
 * Public shell: header, main, footer. Fetches the social channels and public site
 * settings in the browser; the shared brand constants stand in until the API answers.
 */
export function SiteLayout() {
  const { data } = useAsyncData(
    () => Promise.all([getSocialChannels(), getPublicSiteSettings()]),
    [],
  );
  const channels = data?.[0] ?? defaultSocialChannels;
  const settings = data?.[1] ?? defaultSiteSettings;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter channels={channels} settings={settings} />
    </div>
  );
}
