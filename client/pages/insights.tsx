import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage, getSocialHighlights } from '@/lib/content';
import { useHead } from '@/lib/head';
import { breadcrumbJsonLd, faqItemsFromSections, faqJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { seedPrograms } from '@trajectory/shared';

export function InsightsPage() {
  const { data } = useAsyncData(
    () => Promise.all([getSitePage('insights'), getSocialHighlights(9)]),
    [],
  );

  const page = data?.[0] ?? null;
  const highlights = data?.[1] ?? [];

  useHead(page ? metadataFromSeo(page.seo, '/insights') : null);

  if (!page) return null;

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
