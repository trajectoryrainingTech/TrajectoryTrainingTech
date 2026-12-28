import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowRight, Clock, GraduationCap, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { audiences, type Program } from '@trajectory/shared';

function trackLabel(track: Program['track']): string {
  return audiences.find((audience) => audience.key === track)?.label ?? track;
}

/** Program summary card used on the catalogue and cross-links. */
export function ProgramCard({ program }: { program: Program }) {
  const facts: Array<{ icon: ReactNode; text: string }> = [];
  if (program.gradeBand) {
    facts.push({ icon: <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} />, text: program.gradeBand });
  }
  if (program.contactHours) {
    facts.push({
      icon: <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />,
      text: `${program.contactHours} contact hours`,
    });
  }
  if (program.durationWeeks) {
    facts.push({
      icon: <Users className="h-3.5 w-3.5" strokeWidth={1.75} />,
      text: `${program.durationWeeks} weeks`,
    });
  }

  return (
    <article className="group flex h-full flex-col rounded border border-line bg-white p-6 shadow-card transition-colors hover:border-navy/25">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="royal">{program.domain}</Badge>
        <Badge tone="outline">{trackLabel(program.track)}</Badge>
        {program.featured ? <Badge tone="teal">Popular</Badge> : null}
      </div>

      <h3 className="mt-4 text-lg font-semibold text-navy">
        <Link
          to={`/programs/${program.slug}`}
          className="transition-colors hover:text-royal focus-visible:text-royal"
        >
          {program.title}
        </Link>
      </h3>

      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{program.summary}</p>

      {facts.length > 0 ? (
        <dl className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
          {facts.map((fact) => (
            <div key={fact.text} className="flex items-center gap-1.5 text-xs text-muted">
              <span className="text-teal" aria-hidden="true">
                {fact.icon}
              </span>
              {fact.text}
            </div>
          ))}
        </dl>
      ) : null}

      <Link
        to={`/programs/${program.slug}`}
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-royal transition-colors hover:text-navy"
      >
        View track details
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          strokeWidth={2}
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}
