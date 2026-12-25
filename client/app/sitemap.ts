import type { MetadataRoute } from 'next';
import { publicPageBlueprints } from '@trajectory/shared';
import { getPrograms, getSocialHighlights } from '@/lib/content';
import { SITE_URL, absoluteUrl } from '@/lib/seo';

/**
 * /sitemap.xml — every public page, every published program and any community highlight
 * that links back to this site.
 *
 * Pages and programs come from the content API with a blueprint fallback, so the sitemap
 * is complete even before MongoDB is attached. Social highlights live on Facebook,
 * Instagram and WhatsApp; listing those permalinks here would be wrong, so a highlight is
 * only added when its call-to-action points at a page on this domain.
 */

const CHANGE_FREQUENCY: Record<string, MetadataRoute.Sitemap[number]['changeFrequency']> = {
  home: 'weekly',
  programs: 'weekly',
  community: 'weekly',
  insights: 'weekly',
  work: 'monthly',
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pageEntries: MetadataRoute.Sitemap = Object.values(publicPageBlueprints).map((blueprint) => ({
    url: absoluteUrl(blueprint.path),
    lastModified: now,
    changeFrequency: CHANGE_FREQUENCY[blueprint.slug] ?? 'monthly',
    priority: blueprint.slug === 'home' ? 1 : 0.7,
  }));

  const [programs, highlights] = await Promise.all([getPrograms(), getSocialHighlights(24)]);

  const programEntries: MetadataRoute.Sitemap = programs.map((program) => ({
    url: absoluteUrl(`/programs/${program.slug}`),
    lastModified: program.updatedAt ? new Date(program.updatedAt) : now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const highlightEntries: MetadataRoute.Sitemap = highlights
    .filter((item) => Boolean(item.ctaUrl) && item.ctaUrl!.startsWith(SITE_URL))
    .map((item) => ({
      url: item.ctaUrl as string,
      lastModified: item.postedAt ? new Date(item.postedAt) : now,
      changeFrequency: 'monthly',
      priority: 0.5,
    }));

  return [...pageEntries, ...programEntries, ...highlightEntries];
}
