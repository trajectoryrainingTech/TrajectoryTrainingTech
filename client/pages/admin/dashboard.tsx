import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  FileStack,
  Loader2,
  MessagesSquare,
  Search,
  Share2,
  TriangleAlert,
} from 'lucide-react';
import type { AdminPageSummary } from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSession } from '@/components/admin/session-provider';
import { useHead } from '@/lib/head';

interface Shortcut {
  to: string;
  label: string;
  description: string;
  icon: typeof FileStack;
}

const shortcuts: Shortcut[] = [
  {
    to: '/admin/pages',
    label: 'Pages',
    description: 'Edit sections, headings and copy, then publish.',
    icon: FileStack,
  },
  {
    to: '/admin/social',
    label: 'Social queue',
    description: 'Review imported posts before they reach the site.',
    icon: MessagesSquare,
  },
  {
    to: '/admin/seo',
    label: 'SEO',
    description: 'Titles, descriptions, schema and content scoring.',
    icon: Search,
  },
  {
    to: '/admin/off-page',
    label: 'Off-page',
    description: 'Backlinks, directory citations and indexation notes.',
    icon: Share2,
  },
];

export function AdminDashboardPage() {
  useHead({ title: 'Dashboard | Trajectory admin', robots: 'noindex, nofollow' });

  const { admin } = useSession();
  const [pages, setPages] = useState<AdminPageSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<AdminPageSummary[]>('/admin/pages');
      setPages(data);
      setError(null);
    } catch (caught) {
      setError(caught instanceof ApiRequestError ? caught.message : 'Could not load pages.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const published = pages?.filter((page) => page.status === 'published').length ?? 0;
  const drafts = pages?.filter((page) => !page.hasPublished).length ?? 0;
  const pending =
    pages?.filter((page) => page.hasPublished && page.updatedAt > (page.publishedAt ?? '')).length ??
    0;

  const recent = (pages ?? [])
    .slice()
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Signed in as {admin?.email ?? 'admin'}
          {admin ? (
            <span className="ml-1 uppercase tracking-[0.1em] text-muted/80">({admin.role})</span>
          ) : null}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Pages" value={pages ? pages.length : null} />
        <StatCard label="Published" value={pages ? published : null} />
        <StatCard label="Never published" value={pages ? drafts : null} />
        <StatCard label="Unpublished edits" value={pages ? pending : null} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-start gap-4 rounded border border-navy/10 bg-white p-5 transition-colors hover:border-royal/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-navy/5 text-royal">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-navy">
                  {item.label}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-royal"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">
                  {item.description}
                </span>
              </span>
            </Link>
          );
        })}
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <h2 className="text-base font-semibold text-navy">Recently updated</h2>
          <Link to="/admin/pages" className="text-xs text-royal hover:underline">
            All pages
          </Link>
        </div>

        {pages === null && !error ? (
          <div className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading pages…
          </div>
        ) : null}

        {error ? (
          <div className="rounded border border-navy/10 bg-white p-5">
            <p className="text-sm text-red-600">{error}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => void load()}>
              Try again
            </Button>
          </div>
        ) : null}

        {pages && recent.length === 0 ? (
          <div className="rounded border border-dashed border-navy/20 bg-white px-6 py-10 text-center">
            <p className="text-sm text-muted">
              No pages exist yet. Run <code className="font-mono text-xs text-navy">npm run seed</code>{' '}
              to load the starting content.
            </p>
          </div>
        ) : null}

        {recent.length > 0 ? (
          <ul className="divide-y divide-navy/8 overflow-hidden rounded border border-navy/10 bg-white">
            {recent.map((page) => (
              <li key={page.id}>
                <Link
                  to={`/admin/pages/${page.slug}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-surface/70"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-navy">
                      {page.title}
                    </span>
                    <span className="block font-mono text-xs text-muted">
                      /{page.slug === 'home' ? '' : page.slug}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    {page.hasPublished && page.updatedAt > (page.publishedAt ?? '') ? (
                      <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                        <TriangleAlert className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        Draft edits
                      </span>
                    ) : null}
                    <Badge tone={page.status === 'published' ? 'teal' : 'neutral'}>
                      {page.status}
                    </Badge>
                    <span className="hidden text-xs text-muted sm:inline">
                      {formatDate(page.updatedAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded border border-navy/10 bg-white p-4">
      <p className="text-xs uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular text-navy">
        {value === null ? <span className="text-muted/50">—</span> : value}
      </p>
    </div>
  );
}
