import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { Magnetic } from '@/components/site/reveal';
import { contact, site } from '@trajectory/shared';
import { isActive, siteNavLinks } from './nav-links';

/**
 * Public header. Sticky, flat white, hairline bottom border — no gradient, no blur.
 * The mobile panel is a plain disclosure rather than an animated overlay so it stays
 * usable on the low-end devices most school staff actually carry.
 */
export function SiteHeader() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  // Close the mobile panel whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-white">
      <Container className="flex h-[68px] items-center justify-between gap-4">
        <Link to="/" className="flex items-center" aria-label={`${site.name} home`}>
          <img
            src="/images/trajectory-logo.png"
            alt="Trajectory Training and Consultancy"
            width={258}
            height={120}
            fetchPriority="high"
            className="h-10 w-auto"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {siteNavLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-sm px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'text-royal' : 'text-navy/75 hover:bg-navy/5 hover:text-navy',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={contact.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-sm px-3 text-sm font-medium text-navy transition-colors hover:bg-navy/5"
          >
            <MessageCircle className="h-4 w-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            WhatsApp
          </a>
          <Magnetic>
            <ButtonLink href="/contact" size="sm">
              Partner With Us
            </ButtonLink>
          </Magnetic>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="site-mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-10 w-10 place-items-center rounded-sm text-navy transition-colors hover:bg-navy/5 lg:hidden"
        >
          {open ? (
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </Container>

      {open ? (
        <div id="site-mobile-nav" className="border-t border-navy/10 bg-white lg:hidden">
          <Container className="flex flex-col py-3">
            {siteNavLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                className={cn(
                  'rounded-sm px-3 py-3 text-sm font-medium',
                  isActive(pathname, link.href) ? 'bg-navy/5 text-royal' : 'text-navy',
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-navy/10 pt-4">
              <ButtonLink href="/contact">Partner With Us</ButtonLink>
              <a
                href={contact.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded border border-navy/20 text-sm font-medium text-navy"
              >
                <MessageCircle className="h-4 w-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
                WhatsApp {contact.phoneDisplay}
              </a>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
