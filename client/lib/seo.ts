import type { Metadata } from 'next';
import {
  contact,
  site,
  socialChannels,
  type PageSeo,
  type Program,
  type SectionBlock,
} from '@trajectory/shared';
import { mediaUrl } from './content';

/**
 * Shared SEO helpers for the public storefront.
 *
 * One place decides the canonical URL shape, the social graph and every JSON-LD block, so
 * a page never drifts from the rest of the site. Nothing here invents a value — an absent
 * rating or review count stays absent rather than being guessed.
 */

export const SITE_URL = site.url.replace(/\/+$/, '');

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/** The five verified profiles, reused by the header, footer and Organization.jsonLd. */
export function socialSameAs(): string[] {
  return socialChannels.map((channel) => channel.url);
}

export interface PageMetadataInput {
  title: string;
  description: string;
  /** Route path, e.g. `/about`. Used for the canonical and OpenGraph url. */
  path: string;
  /** Overrides the computed canonical only when an editor set one explicitly. */
  canonical?: string;
  ogImageId?: string | null;
  ogImageAlt?: string;
  noindex?: boolean;
}

/** The one metadata shape every public route returns, so OG/Twitter/canonical never diverge. */
export function buildMetadata(input: PageMetadataInput): Metadata {
  const canonical = input.canonical || absoluteUrl(input.path);
  const image = input.ogImageId
    ? [{ url: mediaUrl(input.ogImageId), alt: input.ogImageAlt || input.title }]
    : undefined;

  return {
    title: { absolute: input.title },
    description: input.description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: site.locale,
      url: absoluteUrl(input.path),
      title: input.title,
      description: input.description,
      images: image,
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: image?.map((entry) => entry.url),
    },
    robots: input.noindex ? { index: false, follow: false } : undefined,
  };
}

/** Convenience wrapper used by every public route's `generateMetadata`. */
export function metadataFromSeo(seo: PageSeo, path: string): Metadata {
  return buildMetadata({
    title: seo.title,
    description: seo.metaDescription,
    path,
    canonical: seo.canonicalUrl,
    ogImageId: seo.ogImageId,
    ogImageAlt: seo.ogImageAlt,
    noindex: seo.noindex,
  });
}

// ---------------------------------------------------------------------------
// JSON-LD builders
// ---------------------------------------------------------------------------

type JsonLd = Record<string, unknown>;

/** Organization for the site as a whole; EducationalOrganization on /about. */
export function organizationJsonLd(
  type: 'Organization' | 'EducationalOrganization' = 'Organization',
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${SITE_URL}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    url: SITE_URL,
    description: site.description,
    email: site.email,
    telephone: contact.phoneE164,
    foundingDate: String(site.foundingYear),
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    areaServed: { '@type': 'Country', name: 'Pakistan' },
    sameAs: socialSameAs(),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: contact.phoneE164,
        contactType: 'customer service',
        areaServed: 'PK',
        availableLanguage: ['en', 'ur'],
      },
    ],
  };
}

/** Course for a single program detail page. */
export function courseJsonLd(program: Program): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: program.title,
    description: program.summary,
    url: absoluteUrl(`/programs/${program.slug}`),
    inLanguage: 'en',
    educationalLevel: program.gradeBand || undefined,
    teaches: program.outcomes,
    provider: {
      '@type': 'EducationalOrganization',
      '@id': `${SITE_URL}/#organization`,
      name: site.name,
      url: SITE_URL,
      sameAs: socialSameAs(),
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'onsite',
      courseWorkload: program.contactHours ? `PT${program.contactHours}H` : undefined,
      location: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.city,
          addressRegion: site.region,
          addressCountry: site.country,
        },
      },
    },
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** FAQPage — only emitted when the page actually renders question/answer pairs. */
export function faqJsonLd(items: FaqItem[], path: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(path)}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/** Home-first trail used by every nested route. */
export function trail(...crumbs: Crumb[]): Crumb[] {
  return [{ name: 'Home', path: '/' }, ...crumbs];
}

/** Pull the FAQ pairs a page renders, so FAQPage stays in step with the visible content. */
export function faqItemsFromSections(sections: SectionBlock[]): FaqItem[] {
  for (const section of sections) {
    if (section.type !== 'faq' || section.visible === false) continue;
    const items = (section.data as { items?: unknown }).items;
    if (!Array.isArray(items)) continue;
    const pairs = items
      .map((entry) => {
        const record = (entry ?? {}) as Record<string, unknown>;
        const question = typeof record.question === 'string' ? record.question.trim() : '';
        const answer = typeof record.answer === 'string' ? record.answer.trim() : '';
        return question && answer ? { question, answer } : null;
      })
      .filter((pair): pair is FaqItem => pair !== null);
    if (pairs.length > 0) return pairs;
  }
  return [];
}
