import type { Metadata } from 'next';
import { PageSections } from '@/components/site/section-renderer';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getSitePage } from '@/lib/content';
import { breadcrumbJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { seedPrograms } from '@trajectory/shared';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage('work');
  return metadataFromSeo(page.seo, '/work');
}

export default async function WorkPage() {
  const page = await getSitePage('work');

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
