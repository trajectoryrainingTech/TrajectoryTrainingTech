'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FileStack,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessagesSquare,
  Search,
  Share2,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { useSession } from './session-provider';
import { site } from '@trajectory/shared';

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  /** Matches nested routes, e.g. /admin/pages/[slug] still highlights "Pages". */
  match: (pathname: string) => boolean;
}

const navItems: NavItem[] = [
  {
    href: '/admin',
    label: 'Dashboard',
    icon: <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    match: (pathname) => pathname === '/admin',
  },
  {
    href: '/admin/pages',
    label: 'Pages',
    icon: <FileStack className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    match: (pathname) => pathname.startsWith('/admin/pages'),
  },
  {
    href: '/admin/social',
    label: 'Social queue',
    icon: <MessagesSquare className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    match: (pathname) => pathname.startsWith('/admin/social'),
  },
  {
    href: '/admin/seo',
    label: 'SEO',
    icon: <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    match: (pathname) => pathname.startsWith('/admin/seo'),
  },
  {
    href: '/admin/off-page',
    label: 'Off-page',
    icon: <Share2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    match: (pathname) => pathname.startsWith('/admin/off-page'),
  },
];

function navClass(active: boolean): string {
  return cn(
    'flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors',
    active ? 'bg-royal text-white' : 'text-navy/75 hover:bg-navy/10 hover:text-navy',
  );
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="space-y-1" aria-label="Admin sections">
      {navItems.map((item) => (
        <Link
          key={item.href}
          to={item.href}
          onClick={onNavigate}
          aria-current={item.match(pathname) ? 'page' : undefined}
          className={navClass(item.match(pathname))}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Guarded admin chrome. The route guard is defence in depth — the API still rejects
 * every request without a valid session cookie.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const { admin, loading, signOut } = useSession();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!loading && !admin) {
      navigate(`/admin/login?next=${encodeURIComponent(pathname)}`, { replace: true });
    }
  }, [loading, admin, navigate, pathname]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut('current');
      navigate('/admin/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  if (loading || !admin) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-band">
        <Loader2 className="h-6 w-6 animate-spin text-navy/60" aria-label="Loading" />
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col gap-8 bg-band px-4 py-6">
      <div>
        <Link to="/admin" className="block text-navy" onClick={() => setNavOpen(false)}>
          <span className="text-sm font-semibold tracking-tight">{site.shortName} admin</span>
          <span className="mt-0.5 block text-[11px] uppercase tracking-[0.14em] text-muted">
            Content platform
          </span>
        </Link>
      </div>
      <NavList pathname={pathname} onNavigate={() => setNavOpen(false)} />
      <div className="mt-auto space-y-3 border-t border-navy/15 pt-5">
        <div className="min-w-0">
          <p className="truncate text-sm text-navy">{admin.email}</p>
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{admin.role}</p>
        </div>
        <Link
          to="/"
          target="_blank"
          rel="noopener"
          className="flex items-center gap-2 text-xs text-navy/75 transition-colors hover:text-navy"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          View public site
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-navy/75 transition-colors hover:bg-navy/10 hover:text-navy disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-surface">
      {/* Fixed sidebar on desktop; a drawer on small screens. */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      <Drawer open={navOpen} onClose={() => setNavOpen(false)} title="Admin navigation" width="sm">
        <div className="-mx-5 -my-5 h-[calc(100%+2.5rem)]">
          <div className="h-full">{sidebar}</div>
        </div>
      </Drawer>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-navy/10 bg-white/95 px-4 backdrop-blur sm:px-6 lg:hidden">
          <Button variant="ghost" size="sm" onClick={() => setNavOpen(true)} aria-label="Open navigation">
            <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <span className="text-sm font-semibold text-navy">{site.shortName} admin</span>
        </header>
        <main className="px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
