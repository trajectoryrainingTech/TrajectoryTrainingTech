import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage, getSocialHighlights, getTestimonials } from '@/lib/content';
import { useHead } from '@/lib/head';
import { faqItemsFromSections, faqJsonLd, metadataFromSeo } from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { seedPrograms } from '@trajectory/shared';

/**
 * Home. The Next.js build rendered this on the server; the SPA fetches the published
 * page, its social highlights and testimonials in one round-trip, then applies the
 * same SEO head and FAQ structured data.
 */
export function HomePage() {
  const { data } = useAsyncData(
    () => Promise.all([getSitePage('home'), getSocialHighlights(9), getTestimonials(6)]),
    [],
  );

  const page = data?.[0] ?? null;
  const highlights = data?.[1] ?? [];
  const testimonials = data?.[2] ?? [];

  useHead(page ? metadataFromSeo(page.seo, '/') : null);

  if (!page) return null;

  const faqItems = faqItemsFromSections(page.sections);

  return (
    <>
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd(faqItems, '/')} /> : null}
      <PageSections
        sections={page.sections}
        socialItems={highlights}
        testimonials={testimonials}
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
