import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { revealOnScroll } from '@/lib/motion';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Fade each direct child in sequence instead of the block as a whole. */
  stagger?: boolean;
  /** Seconds between each child when `stagger` is set. */
  staggerAmount?: number;
  /** Seconds to wait before the tween starts. */
  delay?: number;
  /** Pixels the block rises from while fading in. */
  y?: number;
}

/**
 * Wraps page content and fades it (or its direct children) into view on scroll.
 *
 * Renders a plain block element, so it is safe to drop around any section. When the
 * visitor prefers reduced motion the children render exactly as written — no inline
 * styles, nothing hidden behind JavaScript.
 */
export function Reveal({
  children,
  className,
  stagger = false,
  staggerAmount = 0.08,
  delay = 0,
  y = 24,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const targets: Element[] = stagger ? Array.from(node.children) : [node];
    return revealOnScroll(node, targets, { delay, y, stagger: stagger ? staggerAmount : 0 });
  }, [stagger, staggerAmount, delay, y]);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
