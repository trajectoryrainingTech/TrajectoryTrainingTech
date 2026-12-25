'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Search,
  Star,
  Trash2,
  Undo2,
  UploadCloud,
  X,
} from 'lucide-react';
import type {
  ContentCategory,
  SocialItem,
  SocialItemStatus,
  SocialPage,
  SocialSource,
} from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { SocialItemDrawer } from './social-item-drawer';
import {
  CATEGORY_OPTIONS,
  SOURCE_OPTIONS,
  clampText,
  sourceLabel,
  statusTone,
} from './social-utils';

type StatusFilter = SocialItemStatus | 'all';
type Counts = Record<SocialItemStatus | 'all', number>;

const STATUS_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'published', label: 'Published' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
];

const PAGE_SIZE = 20;

export function SocialQueue({ reloadKey }: { reloadKey: number }) {
  const { toast } = useToast();
  const [status, setStatus] = useState<StatusFilter>('pending');
  const [platform, setPlatform] = useState<'' | SocialSource>('');
  const [category, setCategory] = useState<'' | ContentCategory>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<SocialPage<SocialItem> | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<SocialItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== 'all') params.set('status', status);
      if (platform) params.set('platform', platform);
      if (category) params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      params.set('page', String(page));
      params.set('pageSize', String(PAGE_SIZE));

      const [queue, tallies] = await Promise.all([
        apiFetch<SocialPage<SocialItem>>(`/admin/social/queue?${params.toString()}`),
        apiFetch<Counts>('/admin/social/queue/counts'),
      ]);
      setData(queue);
      setCounts(tallies);
      setError(null);
    } catch (caught) {
      setError(caught instanceof ApiRequestError ? caught.message : 'Could not load the queue.');
    } finally {
      setLoading(false);
    }
  }, [status, platform, category, search, page]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  // Any filter change resets to the first page so the editor never lands on an empty page.
  useEffect(() => {
    setPage(1);
  }, [status, platform, category, search]);

  const apply = useCallback(
    (updated: SocialItem) => {
      setData((current) =>
        current
          ? { ...current, items: current.items.map((item) => (item.id === updated.id ? updated : item)) }
          : current,
      );
      void load();
    },
    [load],
  );

  async function runAction(item: SocialItem, action: 'approve' | 'reject' | 'publish' | 'unpublish') {
    setBusyId(item.id);
    try {
      const updated = await apiFetch<SocialItem>(`/admin/social/${item.id}/${action}`, { method: 'POST' });
      apply(updated);
      toast({
        title:
          action === 'publish'
            ? 'Published to the site'
            : action === 'unpublish'
              ? 'Removed from the site'
              : action === 'approve'
                ? 'Approved'
                : 'Rejected',
        tone: 'success',
      });
    } catch (caught) {
      toast({
        title: 'Action failed',
        description: caught instanceof ApiRequestError ? caught.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(item: SocialItem) {
    if (!window.confirm('Delete this queued post? This cannot be undone.')) return;
    setBusyId(item.id);
    try {
      await apiFetch(`/admin/social/${item.id}`, { method: 'DELETE' });
      toast({ title: 'Post deleted', tone: 'success' });
      void load();
    } catch (caught) {
      toast({
        title: 'Delete failed',
        description: caught instanceof ApiRequestError ? caught.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((tab) => {
            const active = status === tab.value;
            const count = counts ? counts[tab.value] : null;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatus(tab.value)}
                className={
                  'inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-sm transition-colors ' +
                  (active
                    ? 'border-royal bg-royal text-white'
                    : 'border-navy/15 bg-white text-navy hover:border-navy/30')
                }
              >
                {tab.label}
                {count !== null ? (
                  <span
                    className={
                      'rounded-sm px-1.5 py-0.5 text-[11px] tabular ' +
                      (active ? 'bg-white/20 text-white' : 'bg-navy/6 text-muted')
                    }
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search captions"
              aria-label="Search captions"
              className="pl-9"
            />
          </div>
          <Select
            aria-label="Filter by channel"
            value={platform}
            placeholder="All channels"
            onChange={(event) => setPlatform(event.target.value as '' | SocialSource)}
            options={SOURCE_OPTIONS}
          />
          <Select
            aria-label="Filter by category"
            value={category}
            placeholder="All categories"
            onChange={(event) => setCategory(event.target.value as '' | ContentCategory)}
            options={CATEGORY_OPTIONS}
          />
        </div>
      </div>

      {error ? (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <Button variant="outline" size="sm" className="ml-3" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      ) : null}

      {loading && !data ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading queue…
        </div>
      ) : null}

      {data && data.items.length === 0 && !error ? (
        <div className="rounded border border-dashed border-navy/20 bg-white px-6 py-12 text-center">
          <Undo2 className="mx-auto h-5 w-5 text-muted/50" aria-hidden="true" />
          <p className="mt-2 text-sm text-muted">Nothing in this view. Import an export or pick another filter.</p>
        </div>
      ) : null}

      <ul className="space-y-3">
        {(data?.items ?? []).map((item) => {
          const busy = busyId === item.id;
          return (
            <li
              key={item.id}
              className="rounded border border-navy/10 bg-white p-5 transition-colors hover:border-navy/25"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy">{sourceLabel(item.source)}</Badge>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                {item.category ? (
                  <Badge tone="outline" className="normal-case tracking-normal">
                    {item.category}
                  </Badge>
                ) : (
                  <Badge tone="outline" className="normal-case tracking-normal text-amber-700">
                    Uncategorised
                  </Badge>
                )}
                {item.featured ? (
                  <Badge tone="royal" className="gap-1">
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    Featured
                  </Badge>
                ) : null}
                {item.mediaIds.length > 0 ? <Badge tone="teal">Image</Badge> : null}
                {item.postedAt ? (
                  <span className="ml-auto text-xs text-muted">{formatDate(item.postedAt)}</span>
                ) : null}
              </div>

              <div className="mt-3 space-y-1.5">
                {item.title ? <p className="font-medium text-navy">{item.title}</p> : null}
                <p className="text-sm leading-relaxed text-muted">{clampText(item.text, 240)}</p>
              </div>

              {item.tags.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span key={tag} className="rounded-sm bg-surface-strong px-2 py-0.5 text-[11px] text-muted">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-navy/8 pt-4">
                {item.status === 'pending' || item.status === 'rejected' ? (
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => void runAction(item, 'approve')}>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve
                  </Button>
                ) : null}
                {item.status === 'approved' ? (
                  <Button size="sm" disabled={busy} onClick={() => void runAction(item, 'publish')}>
                    <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                    Publish
                  </Button>
                ) : null}
                {item.status === 'published' ? (
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => void runAction(item, 'unpublish')}>
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Unpublish
                  </Button>
                ) : null}
                {item.status !== 'rejected' && item.status !== 'published' ? (
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => void runAction(item, 'reject')}>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Reject
                  </Button>
                ) : null}

                <div className="ml-auto flex items-center gap-2">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin text-muted" aria-hidden="true" /> : null}
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => setEditing(item)}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Button>
                  <button
                    type="button"
                    aria-label="Delete post"
                    disabled={busy}
                    onClick={() => void removeItem(item)}
                    className="rounded-sm border border-navy/15 p-2 text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {data && data.total > data.pageSize ? (
        <div className="flex items-center justify-between border-t border-navy/10 pt-4 text-sm text-muted">
          <span>
            Page {data.page} of {totalPages} · {data.total} post{data.total === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}

      <SocialItemDrawer
        open={Boolean(editing)}
        item={editing}
        onClose={() => setEditing(null)}
        onSaved={apply}
      />
    </div>
  );
}
