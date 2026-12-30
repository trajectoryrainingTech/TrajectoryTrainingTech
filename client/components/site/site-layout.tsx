import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { initSmoothScroll, refreshScrollTriggers } from '@/lib/motion';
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
  const { pathname } = useLocation();
  const { data } = useAsyncData(
    () => Promise.all([getSocialChannels(), getPublicSiteSettings()]),
    [],
  );
  const channels = data?.[0] ?? defaultSocialChannels;
  const settings = data?.[1] ?? defaultSiteSettings;

  // Smooth scrolling (Lenis) for the public storefront; no-op under reduced motion.
  useEffect(() => initSmoothScroll(), []);

  // Recompute scroll-reveal positions once a new route's content has mounted.
  useEffect(() => {
    refreshScrollTriggers();
  }, [pathname]);

  // Lazy images and web fonts change the page height after first paint; re-measure then.
  useEffect(() => {
    const refresh = () => refreshScrollTriggers();
    window.addEventListener('load', refresh);
    window.addEventListener('resize', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      window.removeEventListener('resize', refresh);
    };
  }, []);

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
