import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, PhoneCall } from 'lucide-react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import {
  CheckList,
  Eyebrow,
  Prose,
  Section,
  SectionHeading,
} from '@/components/ui/container';
import { Badge } from '@/components/ui/badge';
import { Accordion } from '@/components/ui/accordion';
import { Reveal, Magnetic } from '@/components/site/reveal';
import { cn } from '@/lib/cn';
import { mediaUrl } from '@/lib/content';
import {
  flagship,
  socialByKey,
  type CtaContactData,
  type FaqData,
  type HeroData,
  type LabsData,
  type MissionData,
  type SectionBlock,
  type SocialItem,
  type SocialShowcaseData,
  type Testimonial,
  type TestimonialsData,
  type TracksData,
  type TrainingData,
} from '@trajectory/shared';

/**
 * Renders a stored `SectionBlock` as page markup.
 *
 * The renderer is a plain server component: no client JavaScript is shipped for any of
 * these blocks, which keeps the storefront fast on school networks. Only the header
 * (mobile menu) and the inquiry form are client components.
 */

const channelLabels: Record<string, string> = {
  facebook_page: 'Facebook',
  facebook_group: 'Facebook group',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  whatsapp_group: 'WhatsApp',
};

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/**
 * Stand-in for `next/link`: internal paths navigate on the client, absolute URLs fall
 * through to a normal anchor. Every other anchor prop (target, rel, aria-*) passes on.
 */
function AppLink({
  href,
  ...rest
}: { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  if (isExternal(href)) return <a href={href} {...rest} />;
  return <Link to={href} {...rest} />;
}

function SectionImage({
  mediaId,
  alt,
  className,
  sizes,
}: {
  mediaId?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  if (!mediaId) return null;
  return (
    <div className={cn('relative overflow-hidden bg-surface', className)}>
      <img
        src={mediaUrl(mediaId)}
        alt={alt}
        sizes={sizes ?? '(min-width: 1024px) 50vw, 100vw'}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

function HeroSection({ data }: { data: Partial<HeroData> }) {
  // One callout only: the hero states a single verified figure, never a wall of numbers.
  const stat = (data.stats ?? [])[0];

  return (
    <Section surface="surface" space="lg">
      <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div>
          {data.eyebrow ? <Eyebrow>{data.eyebrow}</Eyebrow> : null}
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-navy sm:text-5xl">
            {data.heading}
          </h1>
          {data.subheading ? (
            <p className="mt-5 max-w-prose text-base leading-relaxed text-muted">
              {data.subheading}
            </p>
          ) : null}
          {data.primaryCta || data.secondaryCta ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {data.primaryCta ? (
                <Magnetic>
                  <AppLink
                    href={data.primaryCta.href}
                    target={data.primaryCta.external ? '_blank' : undefined}
                    rel={data.primaryCta.external ? 'noopener noreferrer' : undefined}
                    className="inline-flex h-12 items-center gap-2 rounded bg-royal px-6 text-base font-medium text-white transition-colors hover:bg-royal-dark"
                  >
                    {data.primaryCta.label}
                    <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </AppLink>
                </Magnetic>
              ) : null}
              {data.secondaryCta ? (
                <AppLink
                  href={data.secondaryCta.href}
                  target={data.secondaryCta.external ? '_blank' : undefined}
                  rel={data.secondaryCta.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex h-12 items-center rounded border border-navy/20 bg-white px-6 text-base font-medium text-navy transition-colors hover:border-navy/40"
                >
                  {data.secondaryCta.label}
                </AppLink>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Asymmetric editorial frame: an offset hairline sits behind a portrait panel, and the
            single verified figure is anchored to its lower edge. */}
        <div className="relative mx-auto w-full max-w-md">
          <span
            aria-hidden="true"
            className="absolute -right-3 -top-3 hidden h-full w-full rounded border border-navy/10 lg:block"
          />
          {data.mediaId ? (
            <Reveal animation="clip">
              <SectionImage
                mediaId={data.mediaId}
                alt={data.heading ?? 'Trajectory workshop'}
                className="aspect-[4/5] rounded border border-line"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </Reveal>
          ) : (
            <div className="flex aspect-[4/5] flex-col justify-between rounded border border-line bg-white p-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                  Flagship initiative
                </p>
                <p className="mt-3 font-display text-xl font-semibold text-navy">{flagship.name}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{flagship.blurb}</p>
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-teal">
                {flagship.sdg}
              </p>
            </div>
          )}

          {stat ? (
            <div className="mt-4 rounded border border-line bg-white px-5 py-4 shadow-card lg:absolute lg:-bottom-6 lg:-left-8 lg:mt-0 lg:w-52">
              <p className="font-display text-2xl font-semibold text-navy">{stat.value}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{stat.label}</p>
            </div>
          ) : null}
        </div>
      </div>
    </Section>
  );
}

function MissionSection({ data }: { data: Partial<MissionData> }) {
  return (
    <Section surface="white" space="md">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading title={data.heading ?? ''} />
          {data.body ? <Prose className="mt-6">{data.body}</Prose> : null}
          <Reveal animation="scrub" className="mt-8">
            <SectionImage
              mediaId={data.imageId}
              alt={data.heading ?? 'Trajectory lab'}
              className="aspect-[16/10] rounded border border-navy/10"
            />
          </Reveal>
        </div>
        <div className="lg:pt-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-teal">
            What that means in practice
          </p>
          <CheckList items={data.points ?? []} className="mt-5" />
        </div>
      </div>
    </Section>
  );
}

function TeacherTrainingSection({ data }: { data: Partial<TrainingData> }) {
  const facts = data.facts ?? [];
  const bullets = data.bullets ?? [];

  return (
    <Section surface="surface" space="md">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <Eyebrow>Projects &amp; innovation</Eyebrow>
          <SectionHeading title={data.heading ?? ''} className="mt-1" />
          {data.body ? <Prose className="mt-6">{data.body}</Prose> : null}
          {data.cta ? (
            <AppLink
              href={data.cta.href}
              className="mt-8 inline-flex h-11 items-center gap-2 rounded bg-royal px-5 text-sm font-medium text-white transition-colors hover:bg-royal-dark"
            >
              {data.cta.label}
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </AppLink>
          ) : null}
        </div>

        {facts.length > 0 ? (
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Featured case study
            </p>
            <dl className="mt-4 border-t border-line">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid gap-1 border-b border-line py-5 sm:grid-cols-[9rem_1fr] sm:gap-6"
                >
                  <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted sm:pt-0.5">
                    {fact.label}
                  </dt>
                  <dd className="text-sm leading-relaxed text-navy/85">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>

      {bullets.length > 0 ? (
        <div className="mt-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            More projects
          </p>
          <Reveal
            stagger
            className="mt-4 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-2 lg:grid-cols-4"
          >
            {bullets.map((bullet, index) => (
              <div key={bullet} className="flex flex-col gap-3 bg-white p-5">
                <span
                  aria-hidden="true"
                  className="tabular font-display text-xs font-semibold text-teal"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-sm leading-relaxed text-navy/85">{bullet}</p>
              </div>
            ))}
          </Reveal>
        </div>
      ) : null}
    </Section>
  );
}

function StudentTracksSection({ data }: { data: Partial<TracksData> }) {
  const tracks = data.tracks ?? [];
  return (
    <Section surface="white" space="md">
      <SectionHeading
        eyebrow="Who we work with"
        title={data.heading ?? ''}
        description={data.subheading}
      />
      <Reveal stagger className="mt-10 border-t border-line">
        {tracks.map((track) => (
          <div
            key={track.title}
            className="grid gap-5 border-b border-line py-7 md:grid-cols-[0.85fr_1.15fr] md:gap-12"
          >
            <div>
              <h3 className="font-display text-xl font-semibold text-navy">{track.title}</h3>
              {track.body ? (
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">{track.body}</p>
              ) : null}
            </div>
            <div>
              {(track.items ?? []).length > 0 ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {(track.items ?? []).map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-navy/85">
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-teal"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              {track.cta ? (
                <AppLink
                  href={track.cta.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-teal transition-colors hover:text-navy"
                >
                  {track.cta.label}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </AppLink>
              ) : null}
            </div>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}

function LabsSection({ data }: { data: Partial<LabsData> }) {
  const items = data.items ?? [];
  return (
    <Section surface="surface" space="md">
      <SectionHeading
        eyebrow="Expertise"
        title={data.heading ?? ''}
        description={data.subheading}
      />
      <Reveal stagger className="mt-10 border-t border-line">
        {items.map((item, index) => (
          <div
            key={item.title}
            className="grid gap-5 border-b border-line py-7 md:grid-cols-[2.5rem_1.15fr_1.15fr_0.85fr] md:gap-8"
          >
            <span aria-hidden="true" className="tabular font-display text-sm font-semibold text-teal">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                {item.domain}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-navy">{item.title}</h3>
              {item.body ? (
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              ) : null}
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                Deliverables
              </p>
              <ul className="mt-3 space-y-1.5">
                {(item.equipment ?? []).map((entry) => (
                  <li key={entry} className="flex gap-2.5 text-sm leading-relaxed text-navy/80">
                    <span
                      aria-hidden="true"
                      className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-teal"
                    />
                    {entry}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              {item.grades ? (
                <>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                    Audience
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-navy/80">{item.grades}</p>
                </>
              ) : null}
              <Link
                to="/programs"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-teal transition-colors hover:text-navy"
              >
                See the programme
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}

interface ShowcaseItem {
  key: string;
  mediaId: string | null;
  alt: string;
  caption: string;
  url?: string;
  channel?: string;
}

function toShowcaseItems(
  sectionItems: NonNullable<SocialShowcaseData['items']>,
  socialItems: SocialItem[],
): ShowcaseItem[] {
  if (sectionItems.length > 0) {
    return sectionItems.map((item, index) => ({
      key: `section-${index}`,
      mediaId: item.mediaId ?? null,
      alt: item.caption,
      caption: item.caption,
      url: item.url,
      channel: item.channel,
    }));
  }
  return socialItems.map((item) => ({
    key: item.id,
    mediaId: item.mediaIds[0] ?? null,
    alt: item.mediaAlt || item.title || item.excerpt || '',
    caption: item.excerpt || item.title || item.text,
    url: item.ctaUrl || item.permalink || item.externalUrl || undefined,
    channel: item.source,
  }));
}

function SocialShowcaseSection({
  data,
  socialItems,
}: {
  data: Partial<SocialShowcaseData>;
  socialItems: SocialItem[];
}) {
  const items = toShowcaseItems(data.items ?? [], socialItems);
  const followCta = data.followCta ?? {
    label: 'Follow on Instagram',
    href: socialByKey.instagram.url,
    external: true,
  };

  return (
    <Section surface="white" space="md">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Community"
          title={data.heading ?? ''}
          description={data.subheading}
          className="sm:max-w-2xl"
        />
        <AppLink
          href={followCta.href}
          target={followCta.external ? '_blank' : undefined}
          rel={followCta.external ? 'noopener noreferrer' : undefined}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm border border-navy/20 px-4 text-sm font-medium text-navy transition-colors hover:border-navy/40 hover:bg-surface"
        >
          {followCta.label}
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </AppLink>
      </div>

      {items.length > 0 ? (
        <Reveal stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const card = (
              <article className="flex h-full flex-col overflow-hidden rounded border border-line bg-white transition-colors hover:border-navy/25">
                {item.mediaId ? (
                  <SectionImage
                    mediaId={item.mediaId}
                    alt={item.alt || item.caption}
                    className="aspect-[4/3] border-b border-line"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                ) : null}
                <div className="flex flex-1 flex-col p-5">
                  {item.channel ? (
                    <Badge tone="outline" className="self-start">
                      {channelLabels[item.channel] ?? item.channel}
                    </Badge>
                  ) : null}
                  <p className="mt-3 line-clamp-5 flex-1 text-sm leading-relaxed text-navy/85">
                    {item.caption}
                  </p>
                </div>
              </article>
            );
            return item.url ? (
              <AppLink
                key={item.key}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full"
              >
                {card}
              </AppLink>
            ) : (
              <div key={item.key} className="h-full">
                {card}
              </div>
            );
          })}
        </Reveal>
      ) : (
        <p className="mt-8 max-w-prose text-sm leading-relaxed text-muted">
          New workshop photos and competition runs appear here once they have been reviewed.
          Until then, the latest updates are on our social profiles.
        </p>
      )}
    </Section>
  );
}

function TestimonialsSection({
  data,
  testimonials,
}: {
  data: Partial<TestimonialsData>;
  testimonials: Testimonial[];
}) {
  const items =
    (data.items ?? []).length > 0
      ? (data.items ?? []).map((item, index) => ({ key: `section-${index}`, ...item }))
      : testimonials.map((item) => ({
          key: item.id,
          quote: item.quote,
          author: item.author,
          role: item.role,
          institution: item.institution,
          city: item.city,
        }));

  // No invented quotes: an empty section is simply not rendered.
  if (items.length === 0) return null;

  return (
    <Section surface="surface" space="md">
      <SectionHeading
        eyebrow="Feedback"
        title={data.heading ?? ''}
        description={data.subheading}
      />
      <Reveal stagger className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <figure
            key={item.key}
            className="flex h-full flex-col rounded border border-line bg-white p-6"
          >
            <blockquote className="flex-1 text-sm leading-relaxed text-navy/85">
              “{item.quote}”
            </blockquote>
            <figcaption className="mt-5 border-t border-line pt-4 text-sm">
              <span className="block font-medium text-navy">{item.author}</span>
              <span className="block text-xs text-muted">
                {[item.role, item.institution, item.city].filter(Boolean).join(' · ')}
              </span>
            </figcaption>
          </figure>
        ))}
      </Reveal>
    </Section>
  );
}

function FaqSection({ data }: { data: Partial<FaqData> }) {
  const items = (data.items ?? []).map((item, index) => ({
    id: `faq-${index}`,
    question: item.question,
    answer: item.answer,
  }));
  if (items.length === 0) return null;
  return (
    <Section surface="white" space="md">
      <SectionHeading
        eyebrow="FAQ"
        title={data.heading ?? ''}
        description={data.subheading}
      />
      <Accordion items={items} className="mt-8" />
    </Section>
  );
}

function CtaContactSection({ data, form }: { data: Partial<CtaContactData>; form: ReactNode }) {
  return (
    <Section surface="band" space="lg">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            Get in touch
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-navy">{data.heading}</h2>
          {data.body ? (
            <p className="mt-4 max-w-prose text-base leading-relaxed text-muted">{data.body}</p>
          ) : null}
          {(data.points ?? []).length > 0 ? (
            <ul className="mt-8 space-y-3">
              {(data.points ?? []).map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-teal" strokeWidth={1.75} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="rounded border border-line bg-white p-6 shadow-raised sm:p-8">
          <h3 className="text-lg font-semibold text-navy">Tell us about your institution</h3>
          <p className="mt-1.5 text-sm text-muted">
            Share your grades, space and what you already own.
          </p>
          <div className="mt-6">{form}</div>
        </div>
      </div>
    </Section>
  );
}

export interface PageSectionsProps {
  sections: SectionBlock[];
  socialItems?: SocialItem[];
  testimonials?: Testimonial[];
  /** Rendered inside the `cta_contact` block. */
  inquiryForm?: ReactNode;
}

export function PageSections({
  sections,
  socialItems = [],
  testimonials = [],
  inquiryForm = null,
}: PageSectionsProps) {
  const visible = [...sections]
    .filter((section) => section.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <>
      {visible.map((section) => (
        <Reveal key={section.id}>
          <SectionRenderer
            section={section}
            socialItems={socialItems}
            testimonials={testimonials}
            inquiryForm={inquiryForm}
          />
        </Reveal>
      ))}
    </>
  );
}

function SectionRenderer({
  section,
  socialItems,
  testimonials,
  inquiryForm,
}: {
  section: SectionBlock;
  socialItems: SocialItem[];
  testimonials: Testimonial[];
  inquiryForm: ReactNode;
}) {
  switch (section.type) {
    case 'hero':
      return <HeroSection data={section.data as Partial<HeroData>} />;
    case 'mission':
      return <MissionSection data={section.data as Partial<MissionData>} />;
    case 'teacher_training':
      return <TeacherTrainingSection data={section.data as Partial<TrainingData>} />;
    case 'student_tracks':
      return <StudentTracksSection data={section.data as Partial<TracksData>} />;
    case 'iot_robotics_labs':
      return <LabsSection data={section.data as Partial<LabsData>} />;
    case 'social_showcase':
      return (
        <SocialShowcaseSection data={section.data as Partial<SocialShowcaseData>} socialItems={socialItems} />
      );
    case 'testimonials':
      return (
        <TestimonialsSection data={section.data as Partial<TestimonialsData>} testimonials={testimonials} />
      );
    case 'faq':
      return <FaqSection data={section.data as Partial<FaqData>} />;
    case 'cta_contact':
      return <CtaContactSection data={section.data as Partial<CtaContactData>} form={inquiryForm} />;
    default:
      return null;
  }
}
