'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react';
import type {
  BacklinkRecord,
  BacklinkSummary,
  DirectoryCitation,
  IndexationNote,
  OffPageOverview,
} from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';

/**
 * /admin/off-page — the off-page authority tracker.
 *
 * Three registers in one place: backlinks we have earned, the Pakistan STEM and edtech
 * directories worth being listed in, and notes from Search Console about what Google has
 * (or has not) picked up. Nothing here invents authority — it records what actually exists.
 */

const BACKLINK_REL = ['dofollow', 'nofollow', 'ugc', 'sponsored', 'unknown'] as const;
const BACKLINK_STATUS = ['live', 'pending', 'lost', 'broken'] as const;
const OUTREACH_STATUS = ['not_started', 'contacted', 'replied', 'secured', 'declined'] as const;
const CITATION_CATEGORIES = ['edtech', 'stem', 'schools', 'business', 'government'] as const;
const CITATION_STATUS = ['not_listed', 'submitted', 'listed', 'rejected'] as const;
const INDEX_CHANNELS = ['gsc', 'bing', 'manual'] as const;
const INDEX_STATUS = ['ok', 'attention', 'blocked'] as const;

type RunFn = (request: () => Promise<unknown>, success: string) => Promise<boolean>;

export function OffPageWorkspace() {
  const { toast } = useToast();
  const [overview, setOverview] = useState<OffPageOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<OffPageOverview>('/admin/seo/off-page');
      setOverview(data);
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof ApiRequestError ? caught.message : 'Could not load the off-page workspace.',
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const run = useCallback<RunFn>(
    async (request, success) => {
      try {
        await request();
        toast({ title: success, tone: 'success' });
        await load();
        return true;
      } catch (caught) {
        toast({
          title: 'That change did not save',
          description: caught instanceof ApiRequestError ? caught.message : 'Please try again.',
          tone: 'error',
        });
        return false;
      }
    },
    [load, toast],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">Off-page and authority</h1>
        <p className="mt-1 text-sm text-muted">
          Track the links, directory listings and indexation notes that decide whether a page is
          actually found. Records are plain facts — no borrowed metrics.
        </p>
      </header>

      {error ? (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <Button variant="outline" size="sm" className="ml-3" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      ) : null}

      {overview === null && !error ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading the registers…
        </div>
      ) : null}

      {overview ? (
        <>
          <BacklinkPanel backlinks={overview.backlinks} summary={overview.backlinkSummary} run={run} />
          <CitationPanel citations={overview.citations} run={run} />
          <IndexationPanel notes={overview.indexation} run={run} />
        </>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Backlinks
// ---------------------------------------------------------------------------

function BacklinkPanel({
  backlinks,
  summary,
  run,
}: {
  backlinks: BacklinkRecord[];
  summary: BacklinkSummary;
  run: RunFn;
}) {
  const [open, setOpen] = useState(false);
  return (
    <PanelShell
      title="Backlink register"
      description="Every link pointing at the site, with the outreach stage that earned it."
      aside={
        <Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Add backlink
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Total" value={summary.total} />
        <Stat label="Live" value={summary.live} />
        <Stat label="Dofollow" value={summary.dofollow} />
        <Stat label="Referring domains" value={summary.domains} />
      </div>

      {open ? <BacklinkForm run={run} onSaved={() => setOpen(false)} /> : null}

      {backlinks.length === 0 ? (
        <EmptyRow label="No backlinks recorded yet." />
      ) : (
        <ul className="space-y-2">
          {backlinks.map((link) => (
            <li key={link.id} className="rounded-sm border border-navy/10 bg-surface/50 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={relTone(link.rel)}>{link.rel}</Badge>
                    <a
                      href={link.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1 truncate text-sm font-medium text-royal hover:underline"
                    >
                      {link.sourceDomain}
                      <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </div>
                  <p className="truncate text-xs text-muted">Target: {link.targetUrl}</p>
                  {link.anchorText ? (
                    <p className="text-xs text-muted">
                      Anchor: <span className="text-navy">{link.anchorText}</span>
                    </p>
                  ) : null}
                  {link.notes ? <p className="text-xs text-muted/80">{link.notes}</p> : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <InlineSelect
                    label={`Link status for ${link.sourceDomain}`}
                    value={link.status}
                    options={BACKLINK_STATUS}
                    onChange={(value) =>
                      void run(
                        () => apiFetch(`/admin/seo/backlinks/${link.id}`, { method: 'PATCH', body: { status: value } }),
                        'Backlink updated',
                      )
                    }
                  />
                  <InlineSelect
                    label={`Outreach stage for ${link.sourceDomain}`}
                    value={link.outreachStatus}
                    options={OUTREACH_STATUS}
                    onChange={(value) =>
                      void run(
                        () =>
                          apiFetch(`/admin/seo/backlinks/${link.id}`, {
                            method: 'PATCH',
                            body: { outreachStatus: value },
                          }),
                        'Outreach stage updated',
                      )
                    }
                  />
                  <input
                    type="date"
                    aria-label={`Outreach date for ${link.sourceDomain}`}
                    value={link.outreachDate ?? ''}
                    onChange={(event) =>
                      void run(
                        () =>
                          apiFetch(`/admin/seo/backlinks/${link.id}`, {
                            method: 'PATCH',
                            body: { outreachDate: event.target.value },
                          }),
                        'Outreach date updated',
                      )
                    }
                    className="h-9 rounded-sm border border-navy/15 bg-white px-2 text-xs text-ink focus:border-royal focus:outline-none"
                  />
                  <DeleteButton
                    label={`Remove backlink from ${link.sourceDomain}`}
                    onDelete={() =>
                      run(() => apiFetch(`/admin/seo/backlinks/${link.id}`, { method: 'DELETE' }), 'Backlink removed')
                    }
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  );
}

function BacklinkForm({ run, onSaved }: { run: RunFn; onSaved: () => void }) {
  const [sourceUrl, setSourceUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [anchorText, setAnchorText] = useState('');
  const [rel, setRel] = useState<(typeof BACKLINK_REL)[number]>('dofollow');
  const [outreachStatus, setOutreachStatus] = useState<(typeof OUTREACH_STATUS)[number]>('contacted');
  const [outreachDate, setOutreachDate] = useState('');

  async function submit() {
    const ok = await run(
      () =>
        apiFetch('/admin/seo/backlinks', {
          method: 'POST',
          body: { sourceUrl, targetUrl, anchorText, rel, outreachStatus, outreachDate },
        }),
      'Backlink added',
    );
    if (ok) {
      setSourceUrl('');
      setTargetUrl('');
      setAnchorText('');
      setOutreachDate('');
      onSaved();
    }
  }

  return (
    <div className="space-y-4 rounded-sm border border-navy/12 bg-surface/50 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Source URL" htmlFor="backlink-source" required>
          <Input
            id="backlink-source"
            value={sourceUrl}
            onChange={(event) => setSourceUrl(event.target.value)}
            placeholder="https://example.pk/article"
          />
        </Field>
        <Field label="Target URL on our site" htmlFor="backlink-target" required>
          <Input
            id="backlink-target"
            value={targetUrl}
            onChange={(event) => setTargetUrl(event.target.value)}
            placeholder="https://trajectorytraining.org/programs"
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Anchor text" htmlFor="backlink-anchor">
          <Input
            id="backlink-anchor"
            value={anchorText}
            onChange={(event) => setAnchorText(event.target.value)}
            placeholder="robotics lab consultancy"
          />
        </Field>
        <Field label="Outreach date" htmlFor="backlink-date">
          <Input
            id="backlink-date"
            type="date"
            value={outreachDate}
            onChange={(event) => setOutreachDate(event.target.value)}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Link type" htmlFor="backlink-rel">
          <Select
            id="backlink-rel"
            value={rel}
            options={BACKLINK_REL.map((value) => ({ value, label: labelize(value) }))}
            onChange={(event) => setRel(event.target.value as (typeof BACKLINK_REL)[number])}
          />
        </Field>
        <Field label="Outreach stage" htmlFor="backlink-outreach">
          <Select
            id="backlink-outreach"
            value={outreachStatus}
            options={OUTREACH_STATUS.map((value) => ({ value, label: labelize(value) }))}
            onChange={(event) =>
              setOutreachStatus(event.target.value as (typeof OUTREACH_STATUS)[number])
            }
          />
        </Field>
      </div>
      <Button size="sm" onClick={() => void submit()}>
        Save backlink
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Citations
// ---------------------------------------------------------------------------

function CitationPanel({ citations, run }: { citations: DirectoryCitation[]; run: RunFn }) {
  const [open, setOpen] = useState(false);
  const listed = citations.filter((entry) => entry.status === 'listed').length;

  return (
    <PanelShell
      title="Pakistan STEM and edtech directories"
      description="A checklist of the directories worth being listed in — useful for referrals, trust and citation consistency."
      aside={
        <Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Add directory
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="On checklist" value={citations.length} />
        <Stat label="Listed" value={listed} />
        <Stat label="Submitted" value={citations.filter((entry) => entry.status === 'submitted').length} />
        <Stat label="Outstanding" value={citations.filter((entry) => entry.status === 'not_listed').length} />
      </div>

      {open ? <CitationForm run={run} onSaved={() => setOpen(false)} /> : null}

      {citations.length === 0 ? (
        <EmptyRow label="No directories on the checklist yet. Add the first one above." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">Directory citation checklist</caption>
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-[0.1em] text-muted">
                <th className="py-1.5 pr-3">Directory</th>
                <th className="py-1.5 pr-3">Category</th>
                <th className="py-1.5 pr-3">Status</th>
                <th className="py-1.5 pr-3">Updated</th>
                <th className="py-1.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/8">
              {citations.map((entry) => (
                <tr key={entry.id}>
                  <td className="max-w-[260px] py-2 pr-3">
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1 truncate font-medium text-royal hover:underline"
                    >
                      {entry.name}
                      <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                    {entry.notes ? <p className="truncate text-xs text-muted">{entry.notes}</p> : null}
                  </td>
                  <td className="py-2 pr-3">
                    <Badge tone="outline">{entry.category}</Badge>
                  </td>
                  <td className="py-2 pr-3">
                    <InlineSelect
                      label={`Status for ${entry.name}`}
                      value={entry.status}
                      options={CITATION_STATUS}
                      onChange={(value) =>
                        void run(
                          () =>
                            apiFetch(`/admin/seo/citations/${entry.id}`, {
                              method: 'PATCH',
                              body: { status: value },
                            }),
                          'Citation status updated',
                        )
                      }
                    />
                  </td>
                  <td className="py-2 pr-3 text-xs text-muted">{entry.updatedAt.slice(0, 10)}</td>
                  <td className="py-2 text-right">
                    <DeleteButton
                      label={`Remove ${entry.name} from the checklist`}
                      onDelete={() =>
                        run(
                          () => apiFetch(`/admin/seo/citations/${entry.id}`, { method: 'DELETE' }),
                          'Directory removed',
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PanelShell>
  );
}

function CitationForm({ run, onSaved }: { run: RunFn; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<(typeof CITATION_CATEGORIES)[number]>('edtech');
  const [status, setStatus] = useState<(typeof CITATION_STATUS)[number]>('not_listed');

  async function submit() {
    const ok = await run(
      () => apiFetch('/admin/seo/citations', { method: 'POST', body: { name, url, category, status } }),
      'Directory added',
    );
    if (ok) {
      setName('');
      setUrl('');
      onSaved();
    }
  }

  return (
    <div className="space-y-4 rounded-sm border border-navy/12 bg-surface/50 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Directory name" htmlFor="citation-name" required>
          <Input
            id="citation-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Pakistan EdTech Directory"
          />
        </Field>
        <Field label="Listing URL" htmlFor="citation-url" required>
          <Input
            id="citation-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://directory.example.pk"
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" htmlFor="citation-category">
          <Select
            id="citation-category"
            value={category}
            options={CITATION_CATEGORIES.map((value) => ({ value, label: labelize(value) }))}
            onChange={(event) => setCategory(event.target.value as (typeof CITATION_CATEGORIES)[number])}
          />
        </Field>
        <Field label="Status" htmlFor="citation-status">
          <Select
            id="citation-status"
            value={status}
            options={CITATION_STATUS.map((value) => ({ value, label: labelize(value) }))}
            onChange={(event) => setStatus(event.target.value as (typeof CITATION_STATUS)[number])}
          />
        </Field>
      </div>
      <Button size="sm" onClick={() => void submit()}>
        Save directory
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Indexation notes
// ---------------------------------------------------------------------------

function IndexationPanel({ notes, run }: { notes: IndexationNote[]; run: RunFn }) {
  const [open, setOpen] = useState(false);

  return (
    <PanelShell
      title="Search Console indexation notes"
      description="What Google and Bing have picked up, phrased as short notes you can act on."
      aside={
        <Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Add note
        </Button>
      }
    >
      {open ? <IndexationForm run={run} onSaved={() => setOpen(false)} /> : null}

      {notes.length === 0 ? (
        <EmptyRow label="No indexation notes yet. Record what Search Console is reporting." />
      ) : (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li key={note.id} className="rounded-sm border border-navy/10 bg-surface/50 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={indexStatusTone(note.status)}>{labelize(note.status)}</Badge>
                    <span className="text-sm font-medium text-navy">{note.label}</span>
                    <Badge tone="outline">{note.channel.toUpperCase()}</Badge>
                  </div>
                  <p className="text-xs text-muted">{note.detail}</p>
                  <p className="text-[11px] text-muted/70">Updated {note.updatedAt.slice(0, 10)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <InlineSelect
                    label={`Status for ${note.label}`}
                    value={note.status}
                    options={INDEX_STATUS}
                    onChange={(value) =>
                      void run(
                        () =>
                          apiFetch(`/admin/seo/indexation/${note.id}`, {
                            method: 'PATCH',
                            body: { status: value },
                          }),
                        'Indexation note updated',
                      )
                    }
                  />
                  <DeleteButton
                    label={`Remove note ${note.label}`}
                    onDelete={() =>
                      run(
                        () => apiFetch(`/admin/seo/indexation/${note.id}`, { method: 'DELETE' }),
                        'Note removed',
                      )
                    }
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  );
}

function IndexationForm({ run, onSaved }: { run: RunFn; onSaved: () => void }) {
  const [label, setLabel] = useState('');
  const [channel, setChannel] = useState<(typeof INDEX_CHANNELS)[number]>('gsc');
  const [status, setStatus] = useState<(typeof INDEX_STATUS)[number]>('ok');
  const [detail, setDetail] = useState('');

  async function submit() {
    const ok = await run(
      () => apiFetch('/admin/seo/indexation', { method: 'POST', body: { label, channel, status, detail } }),
      'Indexation note added',
    );
    if (ok) {
      setLabel('');
      setDetail('');
      onSaved();
    }
  }

  return (
    <div className="space-y-4 rounded-sm border border-navy/12 bg-surface/50 p-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Label" htmlFor="index-label" required>
          <Input
            id="index-label"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Programs hub indexed"
          />
        </Field>
        <Field label="Channel" htmlFor="index-channel">
          <Select
            id="index-channel"
            value={channel}
            options={INDEX_CHANNELS.map((value) => ({ value, label: value.toUpperCase() }))}
            onChange={(event) => setChannel(event.target.value as (typeof INDEX_CHANNELS)[number])}
          />
        </Field>
        <Field label="Status" htmlFor="index-status">
          <Select
            id="index-status"
            value={status}
            options={INDEX_STATUS.map((value) => ({ value, label: labelize(value) }))}
            onChange={(event) => setStatus(event.target.value as (typeof INDEX_STATUS)[number])}
          />
        </Field>
      </div>
      <Field label="Detail" htmlFor="index-detail" required>
        <Textarea
          id="index-detail"
          rows={3}
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          placeholder="Coverage report shows all program pages discovered; 2 awaiting crawl."
        />
      </Field>
      <Button size="sm" onClick={() => void submit()}>
        Save note
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

function PanelShell({
  title,
  description,
  aside,
  children,
}: {
  title: string;
  description: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded border border-navy/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-navy">{title}</h2>
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-sm border border-navy/10 bg-white px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular text-navy">{value}</p>
    </div>
  );
}

function EmptyRow({ label }: { label: string }) {
  return (
    <p className="rounded-sm border border-dashed border-navy/15 px-4 py-3 text-sm text-muted">{label}</p>
  );
}

function DeleteButton({ label, onDelete }: { label: string; onDelete: () => Promise<boolean> }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void onDelete()}
      className="rounded-sm border border-navy/15 p-2 text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
    >
      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

function InlineSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className="h-9 rounded-sm border border-navy/15 bg-white px-2 text-xs text-ink focus:border-royal focus:outline-none"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {labelize(option)}
        </option>
      ))}
    </select>
  );
}

function labelize(value: string): string {
  const spaced = value.replace(/_/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function relTone(rel: string): BadgeTone {
  if (rel === 'dofollow') return 'teal';
  if (rel === 'nofollow') return 'outline';
  return 'neutral';
}

function indexStatusTone(status: IndexationNote['status']): BadgeTone {
  if (status === 'ok') return 'teal';
  if (status === 'attention') return 'royal';
  return 'navy';
}
