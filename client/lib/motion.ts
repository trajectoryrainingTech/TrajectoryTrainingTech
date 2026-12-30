import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Shared motion helpers for the public storefront.
 *
 * Motion is a progressive enhancement: every helper here bails out when the visitor
 * has asked the OS for reduced motion, and the CSS in globals.css neutralises
 * transitions for the same case. GSAP is the free, no-license core build
 * (`gsap` + the bundled ScrollTrigger) — no premium plugins, no external service.
 */
gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface RevealOptions {
  /** Pixels the target rises from while fading in. */
  y?: number;
  /** Seconds to wait before the tween starts. */
  delay?: number;
  /** Seconds the tween runs for. */
  duration?: number;
  /** Seconds between each target when animating a group. */
  stagger?: number;
  /** Viewport position that fires the tween (ScrollTrigger `start`). */
  start?: string;
}

const DEFAULTS: Required<RevealOptions> = {
  y: 24,
  delay: 0,
  duration: 0.6,
  stagger: 0,
  start: 'top 85%',
};

/**
 * Fade and rise `targets` into view once, when `trigger` crosses the viewport.
 * Returns a cleanup function that kills the tween and its ScrollTrigger.
 *
 * With reduced motion requested the targets are left untouched (visible), so the page
 * never depends on JavaScript to become readable.
 */
export function revealOnScroll(
  trigger: Element,
  targets: Element[],
  options: RevealOptions = {},
): () => void {
  if (targets.length === 0 || prefersReducedMotion()) return () => {};

  const { y, delay, duration, stagger, start } = { ...DEFAULTS, ...options };
  const tween = gsap.fromTo(
    targets,
    { autoAlpha: 0, y },
    {
      autoAlpha: 1,
      y: 0,
      duration,
      delay,
      ease: 'power2.out',
      stagger,
      scrollTrigger: { trigger, start, once: true },
    },
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

/** Recompute trigger positions after async content (CMS blocks) settles. */
export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh();
}
