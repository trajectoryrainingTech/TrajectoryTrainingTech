import { useEffect } from 'react';

/**
 * Client-side document head for the React SPA.
 *
 * The Next.js build rendered `Metadata` on the server; here every route calls `useHead`
 * with the same data (title, description, canonical, robots, Open Graph/Twitter cards
 * and JSON-LD) so the tags are written into `document.head` after navigation. Base tags
 * declared in index.html are reused and restored between routes rather than duplicated.
 */

export interface PageHead {
  title: string;
  description?: string;
  canonical?: string;
  robots?: string;
  ogType?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  ogImageUrl?: string;
  ogImageAlt?: string;
  twitterCard?: string;
  jsonLd?: Array<Record<string, unknown>>;
}

const MANAGED = 'data-managed-head';

/** Original content of base tags the SPA reuses, so a route change can restore them. */
const baseContent = new Map<Element, { attr: string; value: string | null }>();

function metaFactory(attr: 'name' | 'property', key: string): () => HTMLElement {
  return () => {
    const el = document.createElement('meta');
    el.setAttribute(attr, key);
    return el;
  };
}

function linkFactory(rel: string): () => HTMLElement {
  return () => {
    const el = document.createElement('link');
    el.setAttribute('rel', rel);
    return el;
  };
}

function applyTag(
  selector: string,
  make: () => HTMLElement,
  attr: string,
  value: string | undefined,
  fallback: string | null,
): void {
  const existing = document.head.querySelector(selector);
  if (existing && !baseContent.has(existing)) {
    baseContent.set(existing, { attr, value: existing.getAttribute(attr) });
  }
  if (!existing && value === undefined) return;

  let el = existing as HTMLElement | null;
  if (!el) {
    el = make();
    el.setAttribute(MANAGED, '');
    document.head.appendChild(el);
  }

  const next = value ?? baseContent.get(el)?.value ?? fallback;
  if (next === null || next === undefined) el.removeAttribute(attr);
  else el.setAttribute(attr, next);
}

function resetManaged(): void {
  for (const el of Array.from(document.head.querySelectorAll(`[${MANAGED}]`))) el.remove();
  for (const [el, saved] of baseContent) {
    if (!el.isConnected) continue;
    if (saved.value === null) el.removeAttribute(saved.attr);
    else el.setAttribute(saved.attr, saved.value);
  }
  baseContent.clear();
}

export function applyHead(head: PageHead): void {
  if (typeof document === 'undefined') return;

  document.title = head.title;
  resetManaged();

  applyTag('meta[name="description"]', metaFactory('name', 'description'), 'content', head.description, null);
  applyTag('meta[name="robots"]', metaFactory('name', 'robots'), 'content', head.robots, 'index, follow');
  applyTag('link[rel="canonical"]', linkFactory('canonical'), 'href', head.canonical, null);

  applyTag('meta[property="og:type"]', metaFactory('property', 'og:type'), 'content', head.ogType, null);
  applyTag('meta[property="og:title"]', metaFactory('property', 'og:title'), 'content', head.ogTitle, null);
  applyTag('meta[property="og:description"]', metaFactory('property', 'og:description'), 'content', head.ogDescription, null);
  applyTag('meta[property="og:url"]', metaFactory('property', 'og:url'), 'content', head.ogUrl, null);
  applyTag('meta[property="og:image"]', metaFactory('property', 'og:image'), 'content', head.ogImageUrl, null);
  applyTag('meta[property="og:image:alt"]', metaFactory('property', 'og:image:alt'), 'content', head.ogImageAlt, null);

  applyTag('meta[name="twitter:card"]', metaFactory('name', 'twitter:card'), 'content', head.twitterCard, null);
  applyTag('meta[name="twitter:title"]', metaFactory('name', 'twitter:title'), 'content', head.ogTitle, null);
  applyTag('meta[name="twitter:description"]', metaFactory('name', 'twitter:description'), 'content', head.ogDescription, null);
  applyTag('meta[name="twitter:image"]', metaFactory('name', 'twitter:image'), 'content', head.ogImageUrl, null);

  for (const entry of head.jsonLd ?? []) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(MANAGED, '');
    script.textContent = JSON.stringify(entry).replace(/</g, '\\u003c');
    document.head.appendChild(script);
  }
}

/** Apply `head` whenever it changes. A null head leaves the current tags untouched. */
export function useHead(head: PageHead | null): void {
  const key = head ? JSON.stringify(head) : '';
  useEffect(() => {
    if (head) applyHead(head);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
