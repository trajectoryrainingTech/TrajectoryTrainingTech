import Link from 'next/link';
import Image from 'next/image';
import { Facebook, Instagram, Linkedin, Mail, MessageCircle, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '@/components/ui/container';
import {
  flagship,
  founder,
  proofPoints,
  seedPrograms,
  site,
  type SocialChannelSetting,
  type SocialSource,
} from '@trajectory/shared';
import type { PublicSiteSettings } from '@/lib/content';

const channelIcons: Record<SocialSource, ReactNode> = {
  facebook_page: <Facebook className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
  facebook_group: <Facebook className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
  linkedin: <Linkedin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
  instagram: <Instagram className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
  whatsapp_group: <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
};

/** Mirrors the header: the same five links, so the two never drift apart. */
const quickLinks = [
  { href: '/schools-consultancy', label: 'Services' },
  { href: '/programs', label: 'Programs' },
  { href: '/work', label: 'Work & Projects' },
  { href: '/about', label: 'About' },
  { href: '/insights', label: 'Insights' },
];

/**
 * Public footer. Every link here is either a real route or a verified external profile —
 * no placeholder social icons pointing nowhere.
 */
export function SiteFooter({
  channels,
  settings,
}: {
  channels: SocialChannelSetting[];
  settings: PublicSiteSettings;
}) {
  const visibleChannels = channels.filter((channel) => channel.visible !== false);
  const featuredPrograms = seedPrograms
    .filter((program) => program.featured)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .slice(0, 4);

  return (
    <footer className="border-t border-line bg-band text-navy">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Image
            src="/images/trajectory-logo.png"
            alt="Trajectory Training and Consultancy"
            width={258}
            height={120}
            className="h-10 w-auto"
          />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{site.description}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Founded and led by {founder.name}, {founder.role}.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            {flagship.name} · {flagship.sdg}
          </p>
        </div>

        <nav aria-label="Site" className="text-sm">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Explore</h2>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-navy/75 transition-colors hover:text-navy"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Programs" className="text-sm">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Programs</h2>
          <ul className="mt-4 space-y-2.5">
            {featuredPrograms.map((program) => (
              <li key={program.slug}>
                <Link
                  href={`/programs/${program.slug}`}
                  className="text-navy/75 transition-colors hover:text-navy"
                >
                  {program.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Contact</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <a
                href={`tel:${settings.phoneE164}`}
                className="flex items-center gap-2.5 text-navy/75 transition-colors hover:text-navy"
              >
                <Phone className="h-4 w-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
                {settings.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${settings.whatsappE164}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-navy/75 transition-colors hover:text-navy"
              >
                <MessageCircle className="h-4 w-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
                WhatsApp us
              </a>
            </li>
            <li>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 text-navy/75 transition-colors hover:text-navy"
              >
                <Mail className="h-4 w-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
                {settings.email}
              </a>
            </li>
          </ul>

          {visibleChannels.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {visibleChannels.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={channel.label}
                  title={channel.label}
                  className="grid h-9 w-9 place-items-center rounded-sm border border-navy/20 text-navy/75 transition-colors hover:border-navy/40 hover:text-navy"
                >
                  {channelIcons[channel.key]}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </Container>

      <div className="border-t border-navy/10">
        <Container className="flex flex-col gap-3 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. {site.city}, Pakistan.
          </p>
          <p>{proofPoints.map((point) => `${point.value} ${point.label}`).join(' · ')}</p>
        </Container>
      </div>
    </footer>
  );
}
