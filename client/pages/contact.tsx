import { Clock, Mail, MessageCircle, Phone, MapPin } from 'lucide-react';
import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { Section, SectionHeading } from '@/components/ui/container';
import {
  defaultSiteSettings,
  getPublicSiteSettings,
  getSitePage,
  type PublicSiteSettings,
} from '@/lib/content';
import { JsonLd } from '@/components/site/json-ld';
import { useHead } from '@/lib/head';
import {
  breadcrumbJsonLd,
  faqItemsFromSections,
  faqJsonLd,
  metadataFromSeo,
  trail,
} from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { buildSectionBlock, seedPrograms, site } from '@trajectory/shared';

/** Direct-contact band, fed by the public settings the API returns. */
function ContactDetails({ settings }: { settings: PublicSiteSettings }) {
  const rows = [
    {
      icon: <Phone className="h-4 w-4" strokeWidth={1.75} />,
      label: 'Call',
      value: settings.phoneDisplay,
      href: `tel:${settings.phoneE164}`,
    },
    {
      icon: <MessageCircle className="h-4 w-4" strokeWidth={1.75} />,
      label: 'WhatsApp',
      value: settings.phoneDisplay,
      href: `https://wa.me/${settings.whatsappE164}`,
      external: true,
    },
    {
      icon: <Mail className="h-4 w-4" strokeWidth={1.75} />,
      label: 'Email',
      value: settings.email,
      href: `mailto:${settings.email}`,
    },
    {
      icon: <MapPin className="h-4 w-4" strokeWidth={1.75} />,
      label: 'On-site work',
      value: `${site.city}, with travel arranged for other provinces`,
    },
    {
      icon: <Clock className="h-4 w-4" strokeWidth={1.75} />,
      label: 'Response time',
      value: 'Within two working days',
    },
  ];

  return (
    <Section surface="surface" space="md">
      <SectionHeading
        eyebrow="Direct lines"
        title="Reach us the way that suits you"
        description="WhatsApp is fastest for quick questions. Email or the form below is better when you want a written lab plan and a costed proposal."
      />
      <dl className="mt-10 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => {
          const content = (
            <>
              <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-teal">
                <span aria-hidden="true">{row.icon}</span>
                {row.label}
              </dt>
              <dd className="mt-2 text-sm font-medium text-navy">{row.value}</dd>
            </>
          );
          return row.href ? (
            <a
              key={row.label}
              href={row.href}
              target={row.external ? '_blank' : undefined}
              rel={row.external ? 'noopener noreferrer' : undefined}
              className="bg-white p-6 transition-colors hover:bg-surface"
            >
              {content}
            </a>
          ) : (
            <div key={row.label} className="bg-white p-6">
              {content}
            </div>
          );
        })}
      </dl>
    </Section>
  );
}

export function ContactPage() {
  const { data } = useAsyncData(
    () => Promise.all([getSitePage('contact'), getPublicSiteSettings()]),
    [],
  );

  const page = data?.[0] ?? null;
  const settings = data?.[1] ?? defaultSiteSettings;

  useHead(page ? metadataFromSeo(page.seo, '/contact') : null);

  if (!page) return null;

  const cta = buildSectionBlock('contact', 'cta_contact', 10);
  const faqItems = faqItemsFromSections(page.sections);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail({ name: 'Contact', path: '/contact' }))} />
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd(faqItems, '/contact')} /> : null}
      <PageSections sections={page.sections} />
      <ContactDetails settings={settings} />
      <PageSections
        sections={[cta]}
        inquiryForm={
          <InquiryForm
            programOptions={seedPrograms.map((program) => program.title)}
            submitLabel="Send my request"
          />
        }
      />
    </>
  );
}
