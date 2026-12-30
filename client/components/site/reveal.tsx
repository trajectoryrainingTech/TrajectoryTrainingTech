import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { clipRevealOnScroll, magnetic, revealOnScroll, scrubOnScroll } from '@/lib/motion';

export type RevealAnimation = 'rise' | 'clip' | 'scrub';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /**
   * `rise` fades the block (or its direct children) up into view; `clip` wipes it in
   * with a clip-path; `scrub` drifts it with the scroll position.
   */
  animation?: RevealAnimation;
  /** Fade each direct child in sequence instead of the block as a whole (rise only). */
  stagger?: boolean;
  /** Seconds between each child when `stagger` is set. */
  staggerAmount?: number;
  /** Seconds to wait before the tween starts. */
  delay?: number;
  /** Pixels the block rises from (rise) or drifts by (scrub). */
  y?: number;
}

/**
 * Wraps page content and animates it into view on scroll, reversing when scrolled back.
 *
 * Renders a plain block element, so it is safe to drop around any section. When the
 * visitor prefers reduced motion the children render exactly as written — no inline
 * styles, nothing hidden behind JavaScript.
 */
export function Reveal({
  children,
  className,
  animation = 'rise',
  stagger = false,
  staggerAmount = 0.08,
  delay = 0,
  y = 24,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (animation === 'clip') return clipRevealOnScroll(node, node, { delay });
    if (animation === 'scrub') return scrubOnScroll(node, node, { distance: y });
    const targets: Element[] = stagger ? Array.from(node.children) : [node];
    return revealOnScroll(node, targets, { delay, y, stagger: stagger ? staggerAmount : 0 });
  }, [animation, stagger, staggerAmount, delay, y]);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}

export interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** 0–1: how far the child follows the pointer. */
  strength?: number;
}

/** Wraps a CTA so it leans toward the pointer. Still under reduced motion. */
export function Magnetic({ children, className, strength = 0.35 }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    return magnetic(node, strength);
  }, [strength]);

  return (
    <span ref={ref} className={cn('inline-block', className)}>
      {children}
    </span>
  );
}
