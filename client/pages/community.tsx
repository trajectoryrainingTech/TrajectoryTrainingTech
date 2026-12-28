import { Facebook, Instagram, Linkedin, MessageCircle } from 'lucide-react';
import { PageSections } from '@/components/site/section-renderer';
import { Section, SectionHeading } from '@/components/ui/container';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage, getSocialChannels, getSocialHighlights } from '@/lib/content';
import { useHead } from '@/lib/head';
import { breadcrumbJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { buildSectionBlock, type SocialChannelSetting } from '@trajectory/shared';

const channelIcons = {
  facebook_page: Facebook,
  facebook_group: Facebook,
  linkedin: Linkedin,
  instagram: Instagram,
  whatsapp_group: MessageCircle,
} as const;

/** The "where we post" band: the five verified channels, in their configured order. */
function CommunityChannels({ channels }: { channels: SocialChannelSetting[] }) {
  const visible = channels.filter((channel) => channel.visible !== false);
  if (visible.length === 0) return null;

  return (
    <Section surface="band" space="md">
      <SectionHeading
        eyebrow="Where we post"
        title="Five channels, one team behind all of them"
        description="Workshop announcements go to the WhatsApp group; day-to-day photos and competition runs go to Facebook and Instagram."
      />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((channel) => {
          const Icon = channelIcons[channel.key];
          return (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 rounded border border-line bg-white p-5 transition-colors hover:border-navy/30"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-navy/5 text-royal">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-navy">{channel.label}</span>
                <span className="mt-0.5 block truncate text-xs text-muted">{channel.handle}</span>
                {channel.note ? (
                  <span className="mt-2 block text-xs leading-relaxed text-muted">
                    {channel.note}
                  </span>
                ) : null}
              </span>
            </a>
          );
        })}
      </div>
    </Section>
  );
}

export function CommunityPage() {
  const { data } = useAsyncData(
    () => Promise.all([getSitePage('community'), getSocialChannels(), getSocialHighlights(12)]),
    [],
  );

  const page = data?.[0] ?? null;
  const channels = data?.[1] ?? [];
  const highlights = data?.[2] ?? [];

  useHead(page ? metadataFromSeo(page.seo, '/community') : null);

  if (!page) return null;

  const showcase = buildSectionBlock('community', 'social_showcase', 0);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail({ name: 'Community', path: '/community' }))} />
      <PageSections sections={page.sections} />
      <CommunityChannels channels={channels} />
      <PageSections sections={[showcase]} socialItems={highlights} />
    </>
  );
}
