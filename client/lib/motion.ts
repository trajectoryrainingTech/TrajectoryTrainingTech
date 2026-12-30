import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/**
 * Shared motion helpers for the public storefront.
 *
 * Motion is a progressive enhancement: every helper here bails out when the visitor
 * has asked the OS for reduced motion, and the CSS in globals.css neutralises
 * transitions for the same case. GSAP is the free, no-license core build
 * (`gsap` + the bundled ScrollTrigger) and Lenis is the free smooth-scroll library —
 * no premium plugins, no external service.
 */
gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Reversible by default: onEnter play, onLeave reverse, onEnterBack play, onLeaveBack reverse
// — so scrolling back up animates the element back out instead of leaving it snapped in.
const REVERSIBLE_ACTIONS = 'play reverse play reverse';
const ONCE_ACTIONS = 'play none none none';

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
  /** Viewport position that reverses the tween (ScrollTrigger `end`). */
  end?: string;
  /** Replay in reverse when the visitor scrolls back up. Defaults to true. */
  reversible?: boolean;
}

const DEFAULTS: Required<RevealOptions> = {
  y: 24,
  delay: 0,
  duration: 0.6,
  stagger: 0,
  start: 'top 85%',
  end: 'bottom 15%',
  reversible: true,
};

/**
 * Fade and rise `targets` into view, reversing cleanly when scrolled back.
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

  const { y, delay, duration, stagger, start, end, reversible } = { ...DEFAULTS, ...options };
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
      scrollTrigger: {
        trigger,
        start,
        end,
        toggleActions: reversible ? REVERSIBLE_ACTIONS : ONCE_ACTIONS,
        once: !reversible,
      },
    },
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

export interface ClipRevealOptions {
  start?: string;
  end?: string;
  duration?: number;
  delay?: number;
  reversible?: boolean;
}

/**
 * Editorial clip-path wipe: the element is revealed top-to-bottom by animating its
 * `clip-path` inset, reversing when scrolled back. Good for hero media and galleries.
 */
export function clipRevealOnScroll(
  trigger: Element,
  target: Element,
  options: ClipRevealOptions = {},
): () => void {
  if (prefersReducedMotion()) return () => {};

  const {
    start = 'top 80%',
    end = 'bottom 20%',
    duration = 0.9,
    delay = 0,
    reversible = true,
  } = options;

  const tween = gsap.fromTo(
    target,
    { clipPath: 'inset(0 0 100% 0)', autoAlpha: 0 },
    {
      clipPath: 'inset(0 0 0% 0)',
      autoAlpha: 1,
      duration,
      delay,
      ease: 'power3.out',
      scrollTrigger: {
        trigger,
        start,
        end,
        toggleActions: reversible ? REVERSIBLE_ACTIONS : ONCE_ACTIONS,
        once: !reversible,
      },
    },
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

export interface ScrubOptions {
  start?: string;
  end?: string;
  /** Pin the trigger while the scrubbed tween runs. */
  pin?: boolean;
  /** Pixels the target drifts across the scroll range (±distance). */
  distance?: number;
}

/**
 * Scroll-scrubbed drift (and optional pin), driven directly by scroll position rather
 * than a discrete toggle. Used for parallax bands and pinned feature sections.
 */
export function scrubOnScroll(
  trigger: Element,
  target: Element,
  options: ScrubOptions = {},
): () => void {
  if (prefersReducedMotion()) return () => {};

  const { start = 'top bottom', end = 'bottom top', pin = false, distance = 40 } = options;
  const tween = gsap.fromTo(
    target,
    { y: distance },
    {
      y: -distance,
      ease: 'none',
      scrollTrigger: { trigger, start, end, scrub: true, pin },
    },
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

/**
 * Magnetic pointer attraction for a CTA. Returns a cleanup function. Under reduced
 * motion the element is left completely still.
 */
export function magnetic(element: HTMLElement, strength = 0.35): () => void {
  if (prefersReducedMotion()) return () => {};

  const xTo = gsap.quickTo(element, 'x', { duration: 0.4, ease: 'power3.out' });
  const yTo = gsap.quickTo(element, 'y', { duration: 0.4, ease: 'power3.out' });

  const move = (event: PointerEvent) => {
    const rect = element.getBoundingClientRect();
    xTo((event.clientX - (rect.left + rect.width / 2)) * strength);
    yTo((event.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    xTo(0);
    yTo(0);
  };

  element.addEventListener('pointermove', move);
  element.addEventListener('pointerleave', reset);

  return () => {
    element.removeEventListener('pointermove', move);
    element.removeEventListener('pointerleave', reset);
    gsap.set(element, { x: 0, y: 0 });
  };
}

/** Recompute trigger positions after async content (CMS blocks, images, fonts) settles. */
export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh();
}

let lenis: Lenis | null = null;
let rafId = 0;

/**
 * Optional smooth scrolling via Lenis, kept in step with ScrollTrigger by driving Lenis
 * from a requestAnimationFrame loop and letting it update the trigger positions.
 * Returns a cleanup function; a no-op when reduced motion is requested.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {};

  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', () => {
    ScrollTrigger.update();
  });

  const raf = (time: number) => {
    lenis?.raf(time);
    rafId = requestAnimationFrame(raf);
  };
  rafId = requestAnimationFrame(raf);

  return () => {
    cancelAnimationFrame(rafId);
    lenis?.destroy();
    lenis = null;
  };
}
