import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Clock, GraduationCap, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CheckList, Container, Section, SectionHeading } from '@/components/ui/container';
import { ProgramCard } from '@/components/site/program-card';
import { Reveal } from '@/components/site/reveal';
import { InquiryForm } from '@/components/site/inquiry-form';
import { JsonLd } from '@/components/site/json-ld';
import { getProgram, getPrograms } from '@/lib/content';
import { useHead } from '@/lib/head';
import { breadcrumbJsonLd, courseJsonLd, metadataFromSeo, trail } from '@/lib/seo';
import { useAsyncData } from '@/lib/use-async';
import { NotFoundPage } from '@/pages/not-found';
import { audiences, contact, seedPrograms } from '@trajectory/shared';

function trackLabel(track: string): string {
  return audiences.find((audience) => audience.key === track)?.label ?? track;
}

/**
 * Program detail. Loads the track plus its siblings in one round-trip; an unknown slug
 * renders the 404 view rather than a blank page.
 */
export function ProgramDetailPage() {
  const { slug = '' } = useParams();

  const { data, loading } = useAsyncData(async () => {
    const program = await getProgram(slug);
    if (!program) return null;
    const related = (await getPrograms({ track: program.track }))
      .filter((candidate) => candidate.slug !== program.slug)
      .slice(0, 3);
    return { program, related };
  }, [slug]);

  const program = data?.program ?? null;

  useHead(program ? metadataFromSeo(program.seo, `/programs/${program.slug}`) : null);

  if (loading) return null;
  if (!program || !data) return <NotFoundPage />;

  const related = data.related;

  const facts = [
    {
      icon: <GraduationCap className="h-4 w-4" strokeWidth={1.75} />,
      label: 'Who it is for',
      value: program.gradeBand ?? 'Open',
    },
    {
      icon: <Clock className="h-4 w-4" strokeWidth={1.75} />,
      label: 'Contact hours',
      value: program.contactHours ? `${program.contactHours} hours` : 'Scoped per school',
    },
    {
      icon: <Users className="h-4 w-4" strokeWidth={1.75} />,
      label: 'Duration',
      value: program.durationWeeks ? `${program.durationWeeks} weeks` : 'Scheduled with the school',
    },
  ];

  const totalHours = program.syllabus.reduce((sum, unit) => sum + (unit.hours ?? 0), 0);

  return (
    <>
      <JsonLd data={courseJsonLd(program)} />
      <JsonLd
        data={breadcrumbJsonLd(
          trail(
            { name: 'Programs', path: '/programs' },
            { name: program.title, path: `/programs/${program.slug}` },
          ),
        )}
      />
      <section className="bg-band py-section-lg text-navy">
        <Container>
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link to="/programs" className="transition-colors hover:text-navy">
              Programs
            </Link>
            <span aria-hidden="true" className="mx-2 text-navy/30">
              /
            </span>
            <span className="text-navy/80">{program.title}</span>
          </nav>

          <div className="mt-6 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-16">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="outline" className="border-navy/25 text-navy">
                  {program.domain}
                </Badge>
                <Badge tone="outline" className="border-navy/25 text-navy">
                  {trackLabel(program.track)}
                </Badge>
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-navy sm:text-5xl">
                {program.title}
              </h1>
              <p className="mt-5 max-w-prose text-base leading-relaxed text-muted">
                {program.summary}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded bg-royal px-6 text-base font-medium text-white transition-colors hover:bg-royal-dark"
                >
                  Request this track
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </Link>
                <a
                  href={contact.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center rounded border border-navy/30 px-6 text-base font-medium text-navy transition-colors hover:border-navy/50"
                >
                  Ask on WhatsApp
                </a>
              </div>
            </div>

            <dl className="grid gap-px overflow-hidden rounded border border-line bg-line">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-white p-5">
                  <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-muted">
                    <span aria-hidden="true">{fact.icon}</span>
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-navy">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <Section surface="white" space="md">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow={totalHours > 0 ? `${totalHours} contact hours` : 'Syllabus'}
              title="What the track covers"
            />
            <ol className="mt-8 space-y-1">
              {program.syllabus.map((unit, index) => (
                <li key={unit.title} className="border-b border-line py-5">
                  <div className="flex items-baseline gap-4">
                    <span aria-hidden="true" className="tabular text-sm font-semibold text-teal">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-navy">{unit.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{unit.body}</p>
                      {unit.hours ? (
                        <p className="mt-2 text-xs font-medium uppercase tracking-[0.08em] text-teal">
                          {unit.hours} hours
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded border border-line bg-surface p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-navy">
                By the end, a participant can
              </h2>
              <CheckList items={program.outcomes} className="mt-4" />
            </div>

            {(program.prerequisites ?? []).length > 0 ? (
              <div className="rounded border border-line bg-white p-6">
                <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-navy">
                  Before you start
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {(program.prerequisites ?? []).map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted">
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-royal"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </Section>

      <Section surface="band" space="lg">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Book this track
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-navy">Tell us about your school</h2>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-muted">
              Send the grades you teach and the space you have. We will confirm whether {program.title}{' '}
              fits, and what it would take to run it this term.
            </p>
          </div>
          <div className="rounded border border-line bg-white p-6 shadow-raised sm:p-8">
            <InquiryForm
              programOptions={seedPrograms.map((item) => item.title)}
              defaultInterest={program.title}
              submitLabel={`Request ${program.title}`}
            />
          </div>
        </div>
      </Section>

      {related.length > 0 ? (
        <Section surface="surface" space="md">
          <SectionHeading
            eyebrow="Also worth reading"
            title={`Other ${trackLabel(program.track).toLowerCase()} tracks`}
          />
          <Reveal stagger className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProgramCard key={item.id} program={item} />
            ))}
          </Reveal>
        </Section>
      ) : null}
    </>
  );
}
