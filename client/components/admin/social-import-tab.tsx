'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardPaste, Loader2, PlusCircle } from 'lucide-react';
import type {
  ContentCategory,
  SocialImportResult,
  SocialSource,
} from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { CATEGORY_OPTIONS, SOURCE_OPTIONS, previewPaste } from './social-utils';

type Method = 'json_paste' | 'csv_paste' | 'manual';

const METHOD_OPTIONS: Array<{ value: Method; label: string }> = [
  { value: 'json_paste', label: 'JSON paste (recommended)' },
  { value: 'csv_paste', label: 'CSV paste' },
  { value: 'manual', label: 'Single post (manual entry)' },
];

interface ManualDraft {
  text: string;
  title: string;
  permalink: string;
  category: '' | ContentCategory;
  tags: string;
  mediaAlt: string;
  ctaLabel: string;
  ctaUrl: string;
  postedAt: string;
}

const emptyManual: ManualDraft = {
  text: '',
  title: '',
  permalink: '',
  category: '',
  tags: '',
  mediaAlt: '',
  ctaLabel: '',
  ctaUrl: '',
  postedAt: '',
};

export function SocialImportTab({ onImported }: { onImported: () => void }) {
  const { toast } = useToast();
  const [source, setSource] = useState<SocialSource>('facebook_page');
  const [method, setMethod] = useState<Method>('json_paste');
  const [raw, setRaw] = useState('');
  const [manual, setManual] = useState<ManualDraft>(emptyManual);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SocialImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (method === 'manual') return null;
    if (!raw.trim()) return null;
    return previewPaste(raw, method);
  }, [raw, method]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let payload: Record<string, unknown>;
      if (method === 'manual') {
        payload = {
          source,
          method: 'manual',
          items: [
            {
              source,
              text: manual.text,
              title: manual.title,
              permalink: manual.permalink,
              ...(manual.category ? { category: manual.category } : {}),
              tags: manual.tags
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean),
              mediaAlt: manual.mediaAlt,
              ctaLabel: manual.ctaLabel,
              ctaUrl: manual.ctaUrl,
              postedAt: manual.postedAt,
            },
          ],
        };
      } else {
        payload = { source, method, raw };
      }

      const data = await apiFetch<SocialImportResult>('/admin/social/import', {
        method: 'POST',
        body: payload,
      });
      setResult(data);
      setRaw('');
      setManual(emptyManual);
      toast({
        title: 'Import stored',
        description: `${data.accepted} queued · ${data.duplicates} duplicate${data.duplicates === 1 ? '' : 's'} skipped · ${data.rejected} rejected.`,
        tone: data.accepted > 0 ? 'success' : 'info',
      });
      onImported();
    } catch (caught) {
      const message =
        caught instanceof ApiRequestError ? caught.message : 'The import could not be stored.';
      setError(message);
      toast({ title: 'Import failed', description: message, tone: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  const manualValid = method !== 'manual' || manual.text.trim().length >= 5;
  const pasteReady = method === 'manual' || (preview?.ok === true);

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Channel" htmlFor="import-source" required>
            <Select
              id="import-source"
              value={source}
              onChange={(event) => setSource(event.target.value as SocialSource)}
              options={SOURCE_OPTIONS}
            />
          </Field>
          <Field label="Import type" htmlFor="import-method" required>
            <Select
              id="import-method"
              value={method}
              onChange={(event) => setMethod(event.target.value as Method)}
              options={METHOD_OPTIONS}
            />
          </Field>
        </div>

        {method === 'manual' ? (
          <div className="space-y-4 border-t border-navy/10 pt-5">
            <Field label="Post text" htmlFor="manual-text" required hint="At least 5 characters.">
              <Textarea
                id="manual-text"
                rows={4}
                value={manual.text}
                onChange={(event) => setManual({ ...manual, text: event.target.value })}
                placeholder="What did Trajectory post? Paste the caption as written."
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading" htmlFor="manual-title">
                <Input
                  id="manual-title"
                  value={manual.title}
                  onChange={(event) => setManual({ ...manual, title: event.target.value })}
                  placeholder="Short editorial heading"
                />
              </Field>
              <Field label="Original permalink" htmlFor="manual-permalink">
                <Input
                  id="manual-permalink"
                  value={manual.permalink}
                  onChange={(event) => setManual({ ...manual, permalink: event.target.value })}
                  placeholder="https://…"
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category" htmlFor="manual-category">
                <Select
                  id="manual-category"
                  value={manual.category}
                  placeholder="Leave for review"
                  onChange={(event) =>
                    setManual({ ...manual, category: event.target.value as '' | ContentCategory })
                  }
                  options={CATEGORY_OPTIONS}
                />
              </Field>
              <Field label="Tags" htmlFor="manual-tags" hint="Comma separated, no # needed.">
                <Input
                  id="manual-tags"
                  value={manual.tags}
                  onChange={(event) => setManual({ ...manual, tags: event.target.value })}
                  placeholder="workshop, grade 8, karachi"
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Image alt text" htmlFor="manual-alt">
                <Input
                  id="manual-alt"
                  value={manual.mediaAlt}
                  onChange={(event) => setManual({ ...manual, mediaAlt: event.target.value })}
                  placeholder="Describe the image, if one is attached later"
                />
              </Field>
              <Field label="Posted date" htmlFor="manual-posted">
                <Input
                  id="manual-posted"
                  type="date"
                  value={manual.postedAt}
                  onChange={(event) => setManual({ ...manual, postedAt: event.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="CTA button text" htmlFor="manual-ctalabel">
                <Input
                  id="manual-ctalabel"
                  value={manual.ctaLabel}
                  onChange={(event) => setManual({ ...manual, ctaLabel: event.target.value })}
                  placeholder="Book a session"
                />
              </Field>
              <Field label="CTA link" htmlFor="manual-ctaurl">
                <Input
                  id="manual-ctaurl"
                  value={manual.ctaUrl}
                  onChange={(event) => setManual({ ...manual, ctaUrl: event.target.value })}
                  placeholder="/contact or https://…"
                />
              </Field>
            </div>
          </div>
        ) : (
          <div className="space-y-3 border-t border-navy/10 pt-5">
            <Field
              label="Paste export"
              htmlFor="import-raw"
              required
              hint="Export from Meta Business Suite, LinkedIn or Instagram, then paste the JSON or CSV here."
            >
              <Textarea
                id="import-raw"
                rows={12}
                value={raw}
                onChange={(event) => setRaw(event.target.value)}
                spellCheck={false}
                className="font-mono text-xs"
                placeholder={method === 'csv_paste' ? 'text,permalink,postedAt\n…' : '[{ "text": "…", "permalink": "…" }]'}
              />
            </Field>
            {preview ? (
              preview.ok ? (
                <p className="flex items-center gap-2 text-xs text-teal">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Looks readable — {preview.count} row{preview.count === 1 ? '' : 's'} detected.
                </p>
              ) : (
                <p className="flex items-center gap-2 text-xs text-red-600">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {preview.error}
                </p>
              )
            ) : null}
          </div>
        )}

        {error ? (
          <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        <div className="flex items-center gap-3">
          <Button type="submit" loading={submitting} disabled={!manualValid || !pasteReady}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Queue for review
          </Button>
          <p className="text-xs text-muted">
            Items land as <span className="font-medium text-navy">pending</span> — nothing goes public until you
            publish it.
          </p>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded border border-navy/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-navy">
            <ClipboardPaste className="h-4 w-4 text-royal" aria-hidden="true" />
            Why paste, not scrape
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            None of these platforms offer a public read API for a page&apos;s own posts, and scrapers break the
            moment a layout changes. The importer takes the official export instead, normalises the links, drops
            tracking parameters and skips anything already queued.
          </p>
        </div>

        {result ? (
          <div className="rounded border border-navy/10 bg-white p-5">
            <h3 className="text-sm font-semibold text-navy">Last import</h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Queued</dt>
                <dd className="font-medium text-navy tabular">{result.accepted}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Duplicates skipped</dt>
                <dd className="font-medium text-navy tabular">{result.duplicates}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Rejected rows</dt>
                <dd className="font-medium text-navy tabular">{result.rejected}</dd>
              </div>
            </dl>
            {result.batch.errors.length > 0 ? (
              <ul className="mt-3 space-y-1.5 border-t border-navy/10 pt-3 text-xs text-muted">
                {result.batch.errors.slice(0, 8).map((row, index) => (
                  <li key={index}>
                    <span className="font-medium text-navy">Row {row.row}:</span> {row.message}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <div className="rounded border border-dashed border-navy/15 bg-white px-5 py-8 text-center">
            <Loader2 className="mx-auto h-4 w-4 text-muted/40" aria-hidden="true" />
            <p className="mt-2 text-xs text-muted">Import results will appear here.</p>
          </div>
        )}
      </aside>
    </form>
  );
}
