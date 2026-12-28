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
  organizationJsonLd,
  trail,
} from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { buildSectionBlock, seedPrograms } from '@trajectory/shared';

/** About. Appends the mission and contact blocks the editors do not reorder. */
export function AboutPage() {
  const { data: page } = useAsyncData(() => getSitePage('about'), []);

  useHead(page ? metadataFromSeo(page.seo, '/about') : null);

  if (!page) return null;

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
