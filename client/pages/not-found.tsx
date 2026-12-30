import { Link } from 'react-router-dom';
import { Container, Section } from '@/components/ui/container';
import { ButtonLink } from '@/components/ui/button';
import { Reveal } from '@/components/site/reveal';
import { contact } from '@trajectory/shared';

export function NotFoundPage() {
  return (
    <Section space="lg">
      <Container>
        <Reveal>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-teal">404</p>
          <h1 className="mt-3 text-4xl font-semibold text-navy">That page is not here</h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-muted">
            The link may be outdated, or the page was renamed. The program list and teacher training
            pages are the usual places people are looking for.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/programs">Browse programs</ButtonLink>
            <a
              href={contact.whatsappLink}
              className="inline-flex h-11 items-center rounded border border-navy/20 px-4 text-sm font-medium text-navy transition-colors hover:border-navy/40 hover:bg-surface"
            >
              Ask on WhatsApp
            </a>
          </div>
          <p className="mt-6 text-sm text-muted">
            Back to{' '}
            <Link
              to="/"
              className="font-medium text-royal underline decoration-teal/40 underline-offset-4"
            >
              home
            </Link>
            .
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
