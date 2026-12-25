import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'navy' | 'teal' | 'royal' | 'neutral' | 'outline';

const tones: Record<BadgeTone, string> = {
  navy: 'bg-navy/6 text-navy',
  teal: 'bg-teal/12 text-royal',
  royal: 'bg-royal/10 text-royal',
  neutral: 'bg-surface-strong text-muted',
  outline: 'border border-navy/15 text-navy',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

/** Compact label for domains, tracks and statuses. Uppercase tracking stays subtle. */
export function Badge({ tone = 'neutral', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] font-medium uppercase tracking-[0.08em]',
        tones[tone],
        className,
      )}
      {...rest}
    />
  );
}
