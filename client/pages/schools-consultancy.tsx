import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage } from '@/lib/content';
import { useHead } from '@/lib/head';
import {
  breadcrumbJsonLd,
  faqItemsFromSections,
  faqJsonLd,
  metadataFromSeo,
  trail,
} from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { buildSectionBlock, seedPrograms } from '@trajectory/shared';

/** Schools & Consultancy. Appends the teacher-training and contact blocks. */
export function SchoolsConsultancyPage() {
  const { data: page } = useAsyncData(() => getSitePage('schools-consultancy'), []);

  useHead(page ? metadataFromSeo(page.seo, '/schools-consultancy') : null);

  if (!page) return null;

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
