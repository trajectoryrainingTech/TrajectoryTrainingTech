import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge conditional class names, letting later Tailwind utilities win. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** `+923362246010` → `+92 336 2246010` for display only. */
export function formatPhone(e164: string): string {
  const digits = e164.replace(/[^\d+]/g, '');
  const match = /^\+?(\d{2})(\d{3})(\d{7})$/.exec(digits);
  if (!match) return e164;
  return `+${match[1]} ${match[2]} ${match[3]}`;
}

/** Deterministic, human-readable date for listings and term reports. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Turn a heading into a stable anchor id. */
export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
}
