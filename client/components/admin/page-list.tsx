'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileStack, Loader2, Pencil, Search } from 'lucide-react';
import type { AdminPageSummary } from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/field';
import { Button } from '@/components/ui/button';

function statusTone(status: AdminPageSummary['status']): 'teal' | 'neutral' | 'outline' {
  if (status === 'published') return 'teal';
  if (status === 'archived') return 'outline';
  return 'neutral';
}

export function PageList({
  limit,
  heading,
  description,
  filterable = false,
}: {
  limit?: number;
  heading?: string;
  description?: string;
  filterable?: boolean;
}) {
  const [pages, setPages] = useState<AdminPageSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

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

  const visible = useMemo(() => {
    const sorted = [...(pages ?? [])].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
    const filtered = query
      ? sorted.filter(
          (page) =>
            page.title.toLowerCase().includes(query.toLowerCase()) ||
            page.slug.toLowerCase().includes(query.toLowerCase()),
        )
      : sorted;
    return limit ? filtered.slice(0, limit) : filtered;
  }, [pages, query, limit]);

  return (
    <section className="space-y-4">
      {heading || filterable ? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            {heading ? <h2 className="text-base font-semibold text-navy">{heading}</h2> : null}
            {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
          </div>
          {filterable ? (
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter by title or slug"
                aria-label="Filter pages"
                className="pl-9"
              />
            </div>
          ) : null}
        </div>
      ) : null}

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

      {pages && visible.length === 0 ? (
        <div className="rounded border border-dashed border-navy/20 bg-white px-6 py-10 text-center">
          <FileStack className="mx-auto h-5 w-5 text-muted/60" aria-hidden="true" />
          <p className="mt-2 text-sm text-muted">
            {query ? 'No page matches that filter.' : 'No pages exist yet. Run the seed script to get started.'}
          </p>
        </div>
      ) : null}

      {visible.length > 0 ? (
        <div className="overflow-hidden rounded border border-navy/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy/10 bg-surface/70 text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Page</th>
                <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Status</th>
                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Sections</th>
                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Updated</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((page) => (
                <tr key={page.id} className="border-b border-navy/8 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-navy">{page.title}</span>
                      <span className="font-mono text-xs text-muted">/{page.slug === 'home' ? '' : page.slug}</span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <div className="flex items-center gap-2">
                      <Badge tone={statusTone(page.status)}>{page.status}</Badge>
                      {!page.hasPublished ? <span className="text-xs text-muted">never published</span> : null}
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-muted tabular md:table-cell">{page.sectionCount}</td>
                  <td className="hidden px-4 py-3 text-muted md:table-cell">{formatDate(page.updatedAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/admin/pages/${page.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-navy/20 px-2.5 py-1.5 text-xs text-navy transition-colors hover:border-royal/40 hover:bg-royal/5"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
