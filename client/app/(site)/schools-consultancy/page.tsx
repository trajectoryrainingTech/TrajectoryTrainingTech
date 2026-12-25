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
  trail,
} from '@/lib/seo';
import { buildSectionBlock, seedPrograms } from '@trajectory/shared';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage('schools-consultancy');
  return metadataFromSeo(page.seo, '/schools-consultancy');
}

export default async function SchoolsConsultancyPage() {
  const page = await getSitePage('schools-consultancy');
  const sections = [
    ...page.sections,
    buildSectionBlock('schools-consultancy', 'teacher_training', 1),
    buildSectionBlock('schools-consultancy', 'cta_contact', 2),
  ];

  const faqItems = faqItemsFromSections(sections);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          trail({ name: 'Schools & Consultancy', path: '/schools-consultancy' }),
        )}
      />
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd(faqItems, '/schools-consultancy')} /> : null}
      <PageSections
        sections={sections}
        inquiryForm={
          <InquiryForm
            programOptions={seedPrograms.map((program) => program.title)}
            submitLabel="Book a site visit"
          />
        }
      />
    </>
  );
}
