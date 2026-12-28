import {
  buildSeedPage,
  contact,
  findSeedProgram,
  seedPrograms,
  site,
  socialChannels,
  type ApiResult,
  type PageSeo,
  type Program,
  type SectionBlock,
  type SocialChannelSetting,
  type SocialItem,
  type SocialPage,
  type Testimonial,
} from '@trajectory/shared';
import { API_BASE_URL } from './api';

/**
 * Public reads for the storefront.
 *
 * Every call goes to the Express API, which returns only published records. If the API is
 * unreachable — for example before MongoDB is attached — the shared blueprints answer
 * instead so the pages still render.
 */

const REQUEST_TIMEOUT_MS = 2500;

export interface SitePage {
  slug: string;
  title: string;
  sections: SectionBlock[];
  seo: PageSeo;
}

export interface PublicSiteSettings {
  phoneDisplay: string;
  phoneE164: string;
  whatsappE164: string;
  email: string;
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api${path}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as ApiResult<T> | null;
    return payload && payload.ok ? payload.data : null;
  } catch {
    return null;
  }
}

/** A published page, falling back to the shared blueprint when the API cannot answer. */
export async function getSitePage(slug: string): Promise<SitePage> {
  const remote = await getJson<SitePage>(`/content/pages/${slug}`);
  if (remote && remote.sections && remote.sections.length > 0) return remote;

  const fallback = buildSeedPage(slug);
  if (fallback) return fallback;

  throw new Error(`No public page is defined for the slug "${slug}"`);
}

export interface ProgramFilter {
  track?: Program['track'];
  domain?: Program['domain'];
}

export async function getPrograms(filter: ProgramFilter = {}): Promise<Program[]> {
  const query = new URLSearchParams();
  if (filter.track) query.set('track', filter.track);
  if (filter.domain) query.set('domain', filter.domain);
  const suffix = query.toString() ? `?${query.toString()}` : '';

  const remote = await getJson<Program[]>(`/content/programs${suffix}`);
  if (remote) return remote;

  return seedPrograms
    .filter((program) => !filter.track || program.track === filter.track)
    .filter((program) => !filter.domain || program.domain === filter.domain)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getProgram(slug: string): Promise<Program | null> {
  const remote = await getJson<Program>(`/content/programs/${slug}`);
  if (remote) return remote;
  return findSeedProgram(slug) ?? null;
}

export async function getTestimonials(limit = 6): Promise<Testimonial[]> {
  return (await getJson<Testimonial[]>(`/content/testimonials?limit=${limit}`)) ?? [];
}

export async function getSocialHighlights(pageSize = 9): Promise<SocialItem[]> {
  const data = await getJson<SocialPage<SocialItem>>(`/social/highlights?pageSize=${pageSize}`);
  return data?.items ?? [];
}

/**
 * The five verified profiles are brand constants, so the footer and community page
 * always have a link to offer even before MongoDB is attached.
 */
export const defaultSocialChannels: SocialChannelSetting[] = socialChannels.map((channel, index) => ({
  id: channel.key,
  key: channel.key,
  label: channel.label,
  handle: channel.handle,
  url: channel.url,
  importable: channel.importable,
  note: channel.note,
  order: index,
  visible: true,
  updatedAt: '',
}));

export const defaultSiteSettings: PublicSiteSettings = {
  phoneDisplay: contact.phoneDisplay,
  phoneE164: contact.phoneE164,
  whatsappE164: contact.whatsappE164,
  email: site.email,
};

export async function getSocialChannels(): Promise<SocialChannelSetting[]> {
  const remote = await getJson<SocialChannelSetting[]>('/social/channels');
  if (remote && remote.length > 0) return remote;
  return defaultSocialChannels;
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const remote = await getJson<PublicSiteSettings>('/content/settings');
  if (remote) return remote;
  return defaultSiteSettings;
}

/** Public URL of a GridFS asset. The API serves images with long-lived immutable caching. */
export function mediaUrl(id: string): string {
  return `${API_BASE_URL}/api/media/${id}`;
}
