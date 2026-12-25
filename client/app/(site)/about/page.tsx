import type { Metadata } from 'next';
import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage } from '@/lib/content';
import {
  breadcrumbJsonLd,
  faqItemsFromSections,
  faqJsonLd,
  metadataFromSeo,
  organizationJsonLd,
  trail,
} from '@/lib/seo';
import { buildSectionBlock, seedPrograms } from '@trajectory/shared';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage('about');
  return metadataFromSeo(page.seo, '/about');
}

export default async function AboutPage() {
  const page = await getSitePage('about');
  const sections = [
    ...page.sections,
    buildSectionBlock('about', 'mission', 1),
    buildSectionBlock('about', 'cta_contact', 2),
  ];

  const faqItems = faqItemsFromSections(sections);

  return (
    <>
      <JsonLd data={organizationJsonLd('EducationalOrganization')} />
      <JsonLd data={breadcrumbJsonLd(trail({ name: 'About', path: '/about' }))} />
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd(faqItems, '/about')} /> : null}
      <PageSections
        sections={sections}
        inquiryForm={
          <InquiryForm
            programOptions={seedPrograms.map((program) => program.title)}
            submitLabel="Request a lab plan"
          />
        }
      />
    </>
  );
}
