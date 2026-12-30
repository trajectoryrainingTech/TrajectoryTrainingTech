import { PageSections } from '@/components/site/section-renderer';
import { ProgramCard } from '@/components/site/program-card';
import { Reveal } from '@/components/site/reveal';
import { Section, SectionHeading } from '@/components/ui/container';
import { JsonLd } from '@/components/site/json-ld';
import { getPrograms, getSitePage } from '@/lib/content';
import { useHead } from '@/lib/head';
import { breadcrumbJsonLd, faqItemsFromSections, faqJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { audiences } from '@trajectory/shared';

export function ProgramsPage() {
  const { data } = useAsyncData(
    () => Promise.all([getSitePage('programs'), getPrograms()]),
    [],
  );

  const page = data?.[0] ?? null;
  const programs = data?.[1] ?? [];

  useHead(page ? metadataFromSeo(page.seo, '/programs') : null);

  if (!page) return null;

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
              <Reveal stagger className="mt-8 grid gap-6 md:grid-cols-2">
                {group.programs.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </Reveal>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
