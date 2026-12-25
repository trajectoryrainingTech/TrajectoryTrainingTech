import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Horizontal rhythm lock — every public page uses this container. */
export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-content px-5 sm:px-8', className)} {...rest} />;
}

const spacing = {
  none: 'py-0',
  sm: 'py-section-sm',
  md: 'py-section',
  lg: 'py-section-lg',
} as const;

const surfaces = {
  white: 'bg-white text-ink',
  surface: 'bg-surface text-ink',
  // Light grey band (#dadada) — footer/contact/CTA strips. Text stays ink so it is legible.
  band: 'bg-band text-navy',
  royal: 'bg-royal text-white',
} as const;

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  space?: keyof typeof spacing;
  surface?: keyof typeof surfaces;
  /** Anchor id, used by the builder for in-page links and audit checks. */
  id?: string;
}

export function Section({
  space = 'md',
  surface = 'white',
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <section className={cn(spacing[space], surfaces[surface], className)} {...rest}>
      <Container>{children}</Container>
    </section>
  );
}

/** Small uppercase label above a heading. Never used as a fake heading level. */
export function Eyebrow({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-[11px] font-medium uppercase tracking-[0.14em] text-teal', className)}
      {...rest}
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as: Tag = 'h2',
  className,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl',
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Tag
        className={cn(
          'mt-3 font-semibold tracking-tight text-navy',
          Tag === 'h1' ? 'text-4xl sm:text-5xl' : 'text-3xl',
        )}
      >
        {title}
      </Tag>
      {description ? (
        <div className="mt-4 text-base leading-relaxed text-muted">{description}</div>
      ) : null}
      {children}
    </div>
  );
}

/** Body copy block constrained to a comfortable measure. */
export function Prose({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('max-w-prose space-y-4 text-base leading-relaxed text-muted', className)}
      {...rest}
    />
  );
}

/** Bulleted list with a square teal marker instead of a disc. */
export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('space-y-2.5', className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted">
          <span
            aria-hidden="true"
            className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-teal"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
