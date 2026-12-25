import type { Metadata } from 'next';
import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage, getSocialHighlights } from '@/lib/content';
import { breadcrumbJsonLd, faqItemsFromSections, faqJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { seedPrograms } from '@trajectory/shared';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage('insights');
  return metadataFromSeo(page.seo, '/insights');
}

export default async function InsightsPage() {
  const [page, highlights] = await Promise.all([getSitePage('insights'), getSocialHighlights(9)]);

  const faqItems = faqItemsFromSections(page.sections);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail({ name: 'Insights', path: '/insights' }))} />
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd(faqItems, '/insights')} /> : null}
      <PageSections
        sections={page.sections}
        socialItems={highlights}
        inquiryForm={
          <InquiryForm
            programOptions={seedPrograms.map((program) => program.title)}
            submitLabel="Ask us a question"
          />
        }
      />
    </>
  );
}
