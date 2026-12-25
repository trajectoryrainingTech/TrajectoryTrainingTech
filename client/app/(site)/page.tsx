import type { Metadata } from 'next';
import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage, getSocialHighlights, getTestimonials } from '@/lib/content';
import { faqItemsFromSections, faqJsonLd, metadataFromSeo } from '@/lib/seo';
import { seedPrograms } from '@trajectory/shared';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage('home');
  return metadataFromSeo(page.seo, '/');
}

export default async function HomePage() {
  const [page, highlights, testimonials] = await Promise.all([
    getSitePage('home'),
    getSocialHighlights(9),
    getTestimonials(6),
  ]);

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
