import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage } from '@/lib/content';
import { useHead } from '@/lib/head';
import { breadcrumbJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { seedPrograms } from '@trajectory/shared';

export function WorkPage() {
  const { data: page } = useAsyncData(() => getSitePage('work'), []);

  useHead(page ? metadataFromSeo(page.seo, '/work') : null);

  if (!page) return null;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail({ name: 'Work & Projects', path: '/work' }))} />
      <PageSections
        sections={page.sections}
        inquiryForm={
          <InquiryForm
            programOptions={seedPrograms.map((program) => program.title)}
            submitLabel="Start a project"
          />
        }
      />
    </>
  );
}
