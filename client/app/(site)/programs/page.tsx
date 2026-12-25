import type { Metadata } from 'next';
import { PageSections } from '@/components/site/section-renderer';
import { ProgramCard } from '@/components/site/program-card';
import { Section, SectionHeading } from '@/components/ui/container';
import { JsonLd } from '@/components/site/json-ld';
import { getPrograms, getSitePage } from '@/lib/content';
import { breadcrumbJsonLd, faqItemsFromSections, faqJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { audiences } from '@trajectory/shared';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage('programs');
  return metadataFromSeo(page.seo, '/programs');
}

export default async function ProgramsPage() {
  const [page, programs] = await Promise.all([getSitePage('programs'), getPrograms()]);

  const groups = audiences
    .map((audience) => ({
      audience,
      programs: programs.filter((program) => program.track === audience.key),
    }))
    .filter((group) => group.programs.length > 0);

  const faqItems = faqItemsFromSections(page.sections);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail({ name: 'Programs', path: '/programs' }))} />
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd(faqItems, '/programs')} /> : null}
      <PageSections sections={page.sections} />

      <Section surface="white" space="md">
        <div className="space-y-14">
          {groups.map((group) => (
            <div key={group.audience.key} id={group.audience.key} className="scroll-mt-24">
              <SectionHeading
                eyebrow={`${group.programs.length} track${group.programs.length === 1 ? '' : 's'}`}
                title={group.audience.label}
                description={group.audience.blurb}
              />
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {group.programs.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
