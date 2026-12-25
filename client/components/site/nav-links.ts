/**
 * Public top-level navigation.
 *
 * Five links plus a single CTA. Events, partnerships and community updates live inside
 * `/insights`, `/work` and `/community` rather than crowding the header. The Services
 * label points at the existing `/schools-consultancy` route so no URL is broken.
 */
export interface SiteNavLink {
  href: string;
  label: string;
}

export const siteNavLinks: SiteNavLink[] = [
  { href: '/schools-consultancy', label: 'Services' },
  { href: '/programs', label: 'Programs' },
  { href: '/work', label: 'Work & Projects' },
  { href: '/about', label: 'About' },
  { href: '/insights', label: 'Insights' },
];

/** `/programs/stem-foundation-lab` should still highlight "Programs". */
export function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
