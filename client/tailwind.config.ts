import type { Config } from 'tailwindcss';
import { typeScale } from './src/shared/tokens';

/**
 * Brand colours are declared as RGB channel variables so Tailwind opacity
 * modifiers keep working (`bg-navy/5`, `border-white/10`). The palette is warm
 * off-white, crisp white, ink and a single blue accent — see `src/globals.css`
 * for the values. Utility names stay stable so existing markup keeps working.
 */
const brandColor = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`;

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}', './pages/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: brandColor('--color-navy'),
        royal: brandColor('--color-royal'),
        'royal-dark': brandColor('--color-royal-dark'),
        teal: brandColor('--color-teal'),
        white: brandColor('--color-white'),
        ink: brandColor('--color-ink'),
        muted: brandColor('--color-muted'),
        line: brandColor('--color-line'),
        surface: brandColor('--color-surface'),
        'surface-strong': brandColor('--color-surface-2'),
        band: brandColor('--color-band'),
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        mono: ['var(--font-mono)'],
        urdu: ['var(--font-urdu)'],
      },
      fontSize: {
        xs: typeScale.xs,
        sm: typeScale.sm,
        base: typeScale.base,
        lg: typeScale.lg,
        xl: typeScale.xl,
        '2xl': typeScale['2xl'],
        '3xl': typeScale['3xl'],
        '4xl': typeScale['4xl'],
        '5xl': typeScale['5xl'],
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        sm: 'var(--radius-sm)',
        lg: 'calc(var(--radius) + 4px)',
      },
      maxWidth: {
        content: 'var(--content-max)',
        prose: 'var(--prose-max)',
      },
      spacing: {
        section: 'var(--space-md)',
        'section-sm': 'var(--space-sm)',
        'section-lg': 'var(--space-lg)',
      },
      boxShadow: {
        card: '0 1px 2px rgb(var(--color-navy) / 0.04), 0 8px 24px -12px rgb(var(--color-navy) / 0.12)',
        raised: '0 2px 4px rgb(var(--color-navy) / 0.05), 0 18px 40px -20px rgb(var(--color-navy) / 0.22)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 140ms ease-out',
        'slide-in-right': 'slide-in-right 200ms cubic-bezier(0.32, 0.72, 0, 1)',
        'slide-up': 'slide-up 160ms ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
