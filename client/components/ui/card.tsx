import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Flat white container with a hairline border. No glass, no gradient. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded border border-navy/10 bg-white shadow-card', className)}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('border-b border-navy/10 px-6 py-5', className)} {...rest} />;
}

export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 py-6', className)} {...rest} />;
}

export function CardFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('border-t border-navy/10 px-6 py-4', className)} {...rest} />;
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-semibold text-navy', className)} {...rest} />;
}

export function CardDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-1.5 text-sm leading-relaxed text-muted', className)} {...rest} />;
}

/**
 * Row-style card used for lists (programs, social items, backlink register):
 * content on the left, metadata and actions aligned right on desktop.
 */
export function CardRow({
  media,
  className,
  children,
}: {
  media?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded border border-navy/10 bg-white p-5 transition-colors hover:border-navy/25 sm:flex-row sm:items-center sm:gap-6',
        className,
      )}
    >
      {media ? <div className="shrink-0">{media}</div> : null}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
