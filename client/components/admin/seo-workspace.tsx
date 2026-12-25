'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, RefreshCw, Save } from 'lucide-react';
import type {
  SchemaType,
  SeoAnalysis,
  SeoIssue,
  SeoKeywordStat,
  SeoPageDetail,
  SeoPageListItem,
  SeoSectionAnalysis,
} from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { TextControl, ToggleControl } from './field-controls';

/**
 * /admin/seo — the on-page and section scorer.
 *
 * Pick a page or program, set its target keywords, read the live breakdown, edit the meta
 * and per-section headings, then save a draft and ask Next.js to rebuild the page. The
 * numbers come from the server analyzer, so what an editor sees is exactly what ships.
 */

const SCHEMA_TYPES: SchemaType[] = [
  'WebPage',
  'Organization',
  'EducationalOrganization',
  'Course',
  'FAQPage',
];

export function SeoWorkspace() {
  const { toast } = useToast();
  const [items, setItems] = useState<SeoPageListItem[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SeoPageListItem | null>(null);
  const [detail, setDetail] = useState<SeoPageDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    try {
      const data = await apiFetch<SeoPageListItem[]>('/admin/seo/pages');
      setItems(data);
      setListError(null);
      setSelected((current) => current ?? data[0] ?? null);
    } catch (caught) {
      setListError(caught instanceof ApiRequestError ? caught.message : 'Could not load pages.');
    }
  }, []);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const loadDetail = useCallback(async (target: SeoPageListItem) => {
    setDetailError(null);
    setDetail(null);
    try {
      const data = await apiFetch<SeoPageDetail>(
        `/admin/seo/pages/${encodeURIComponent(target.slug)}?type=${target.entityType}`,
      );
      setDetail(data);
    } catch (caught) {
      setDetailError(caught instanceof ApiRequestError ? caught.message : 'Could not score that page.');
    }
  }, []);

  useEffect(() => {
    if (selected) void loadDetail(selected);
  }, [selected, loadDetail]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">On-page SEO</h1>
        <p className="mt-1 text-sm text-muted">
          Score any page or program, tune its keywords and headings, and rebuild it on demand. The
          score is deterministic — the same draft always reads the same.
        </p>
      </header>

      {listError ? (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {listError}
          <Button variant="outline" size="sm" className="ml-3" onClick={() => void loadList()}>
            Try again
          </Button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-2">
          <label htmlFor="seo-page-picker" className="text-xs uppercase tracking-[0.1em] text-muted">
            Page or program
          </label>
          {items === null ? (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading pages…
            </div>
          ) : (
            <select
              id="seo-page-picker"
              value={selected ? `${selected.entityType}:${selected.slug}` : ''}
              onChange={(event) => {
                const match = items.find(
                  (item) => `${item.entityType}:${item.slug}` === event.target.value,
                );
                if (match) setSelected(match);
              }}
              className="h-11 w-full rounded-sm border border-navy/15 bg-white px-3 text-sm text-ink focus:border-royal focus:outline-none"
            >
              {items.map((item) => (
                <option key={`${item.entityType}:${item.slug}`} value={`${item.entityType}:${item.slug}`}>
                  [{item.entityType}] {item.title} — {item.path}
                </option>
              ))}
            </select>
          )}
          {selected ? (
            <p className="pt-1 font-mono text-xs text-muted">{selected.path}</p>
          ) : null}
        </aside>

        <div className="space-y-6">
          {detailError ? (
            <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {detailError}
            </div>
          ) : null}

          {!detail && !detailError ? (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Scoring…
            </div>
          ) : null}

          {detail ? (
            <>
              <ScorePanel analysis={detail.analysis} />
              <OnPageEditor
                detail={detail}
                onSaved={(next) => {
                  setDetail(next);
                  toast({ title: 'SEO settings saved', tone: 'success' });
                }}
                onRevalidated={() =>
                  toast({ title: 'Rebuild requested', description: detail.path, tone: 'info' })
                }
              />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Score panel
// ---------------------------------------------------------------------------

function scoreTone(score: number): BadgeTone {
  if (score >= 75) return 'teal';
  if (score >= 50) return 'royal';
  return 'navy';
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-sm border border-navy/10 bg-white px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium tabular text-navy">{value}</p>
    </div>
  );
}

function ScorePanel({ analysis }: { analysis: SeoAnalysis }) {
  return (
    <section className="space-y-4 rounded border border-navy/10 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-4xl font-semibold tabular text-navy">{analysis.score}</span>
          <div>
            <Badge tone={scoreTone(analysis.score)}>Score / 100</Badge>
            <p className="mt-1 text-xs text-muted">
              Reading ease {analysis.readability} · {analysis.wordCount} words
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge tone="outline">H1 × {analysis.h1Count}</Badge>
          <Badge tone="outline">Alt {analysis.imageAltCoverage}%</Badge>
          <Badge tone="outline">Internal links {analysis.internalLinkCount}</Badge>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Title length" value={`${analysis.metaTitle.length} (${analysis.metaTitle.status})`} />
        <Metric
          label="Description length"
          value={`${analysis.metaDescription.length} (${analysis.metaDescription.status})`}
        />
        <Metric label="Images" value={`${analysis.imageCount}`} />
        <Metric label="External links" value={`${analysis.externalLinkCount}`} />
      </div>

      <IssueList issues={analysis.issues} />
      <KeywordTable stats={analysis.keywordStats} />
      <SectionTable sections={analysis.sections} />
    </section>
  );
}

function IssueList({ issues }: { issues: SeoIssue[] }) {
  if (issues.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-teal/30 bg-teal/5 px-3 py-2 text-sm text-navy">
        <CheckCircle2 className="h-4 w-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
        No on-page issues found.
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {issues.map((issue) => (
        <li
          key={`${issue.field}-${issue.message}`}
          className="flex items-start gap-2 rounded-sm border border-navy/10 bg-surface/60 px-3 py-2"
        >
          <span className="mt-0.5 shrink-0">
            {issue.severity === 'error' ? (
              <AlertTriangle className="h-4 w-4 text-red-600" strokeWidth={1.75} aria-hidden="true" />
            ) : issue.severity === 'warning' ? (
              <AlertTriangle className="h-4 w-4 text-amber-500" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Info className="h-4 w-4 text-royal" strokeWidth={1.75} aria-hidden="true" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-sm text-navy">{issue.message}</span>
            <span className="block font-mono text-[11px] text-muted">{issue.field}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function KeywordTable({ stats }: { stats: SeoKeywordStat[] }) {
  if (stats.length === 0) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Target keyword placement and density</caption>
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.1em] text-muted">
            <th className="py-1.5 pr-3">Keyword</th>
            <th className="py-1.5 pr-3">Role</th>
            <th className="py-1.5 pr-3">Count</th>
            <th className="py-1.5 pr-3">Density</th>
            <th className="py-1.5 pr-3">Title</th>
            <th className="py-1.5 pr-3">Intro</th>
            <th className="py-1.5">Headings</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-navy/8">
          {stats.map((stat) => (
            <tr key={stat.keyword}>
              <td className="py-1.5 pr-3 font-medium text-navy">{stat.keyword}</td>
              <td className="py-1.5 pr-3 text-muted">{stat.role}</td>
              <td className="py-1.5 pr-3 tabular text-navy">{stat.count}</td>
              <td className="py-1.5 pr-3 tabular text-navy">{stat.density}%</td>
              <td className="py-1.5 pr-3">{stat.inTitle ? '✓' : '—'}</td>
              <td className="py-1.5 pr-3">{stat.inFirstParagraph ? '✓' : '—'}</td>
              <td className="py-1.5">{stat.inHeadings ? '✓' : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionTable({ sections }: { sections: SeoSectionAnalysis[] }) {
  if (sections.length === 0) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Per-section content breakdown</caption>
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.1em] text-muted">
            <th className="py-1.5 pr-3">Section</th>
            <th className="py-1.5 pr-3">Heading</th>
            <th className="py-1.5 pr-3">Words</th>
            <th className="py-1.5 pr-3">Images w/ alt</th>
            <th className="py-1.5 pr-3">Links</th>
            <th className="py-1.5">Warnings</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-navy/8">
          {sections.map((section) => (
            <tr key={section.id} className={section.visible ? undefined : 'opacity-60'}>
              <td className="py-1.5 pr-3 font-medium text-navy">{section.label}</td>
              <td className="max-w-[220px] truncate py-1.5 pr-3 text-muted">
                {section.heading || '—'}
              </td>
              <td className="py-1.5 pr-3 tabular text-navy">{section.wordCount}</td>
              <td className="py-1.5 pr-3 tabular text-navy">
                {section.imagesWithAlt}/{section.imageCount}
              </td>
              <td className="py-1.5 pr-3 tabular text-navy">
                {section.internalLinkCount + section.externalLinkCount}
              </td>
              <td className="py-1.5 tabular text-amber-600">{section.issues.length || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------

function OnPageEditor({
  detail,
  onSaved,
  onRevalidated,
}: {
  detail: SeoPageDetail;
  onSaved: (detail: SeoPageDetail) => void;
  onRevalidated: () => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState(detail.seo.title);
  const [metaDescription, setMetaDescription] = useState(detail.seo.metaDescription);
  const [focusKeyword, setFocusKeyword] = useState(detail.seo.focusKeyword ?? '');
  const [secondaryKeywords, setSecondaryKeywords] = useState((detail.seo.secondaryKeywords ?? []).join(', '));
  const [canonicalUrl, setCanonicalUrl] = useState(detail.seo.canonicalUrl ?? '');
  const [schemaType, setSchemaType] = useState<SchemaType>(detail.seo.schemaType);
  const [noindex, setNoindex] = useState(Boolean(detail.seo.noindex));
  const [headings, setHeadings] = useState<Record<string, string>>(() =>
    Object.fromEntries(detail.analysis.sections.map((section) => [section.id, section.heading])),
  );
  const [saving, setSaving] = useState(false);
  const [revalidating, setRevalidating] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setTitle(detail.seo.title);
    setMetaDescription(detail.seo.metaDescription);
    setFocusKeyword(detail.seo.focusKeyword ?? '');
    setSecondaryKeywords((detail.seo.secondaryKeywords ?? []).join(', '));
    setCanonicalUrl(detail.seo.canonicalUrl ?? '');
    setSchemaType(detail.seo.schemaType);
    setNoindex(Boolean(detail.seo.noindex));
    setHeadings(
      Object.fromEntries(detail.analysis.sections.map((section) => [section.id, section.heading])),
    );
    setFieldErrors({});
  }, [detail]);

  const secondaryList = useMemo(
    () =>
      secondaryKeywords
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
    [secondaryKeywords],
  );

  const sectionOverrides = useMemo(() => {
    const overrides: Array<{ id: string; blockSeo: { heading: string } }> = [];
    for (const section of detail.analysis.sections) {
      const next = headings[section.id] ?? '';
      if (next.trim() !== section.heading.trim()) {
        overrides.push({ id: section.id, blockSeo: { heading: next.trim() } });
      }
    }
    return overrides;
  }, [detail.analysis.sections, headings]);

  const isProgram = detail.analysis.entityType === 'program';

  async function save() {
    setSaving(true);
    setFieldErrors({});
    try {
      const updated = await apiFetch<SeoPageDetail>(
        `/admin/seo/pages/${encodeURIComponent(detail.slug)}`,
        {
          method: 'PUT',
          body: {
            revision: detail.revision,
            targetKeywords: [focusKeyword, ...secondaryList].map((entry) => entry.trim()).filter(Boolean),
            seo: {
              title,
              metaDescription,
              focusKeyword,
              secondaryKeywords: secondaryList,
              canonicalUrl,
              schemaType,
              noindex,
            },
            sections: sectionOverrides,
          },
        },
      );
      onSaved(updated);
    } catch (caught) {
      if (caught instanceof ApiRequestError) {
        setFieldErrors(caught.fields ?? {});
        toast({ title: 'Save failed', description: caught.message, tone: 'error' });
      } else {
        toast({ title: 'Save failed', description: 'Please try again.', tone: 'error' });
      }
    } finally {
      setSaving(false);
    }
  }

  async function revalidate() {
    setRevalidating(true);
    try {
      await apiFetch('/admin/seo/revalidate', { method: 'POST', body: { paths: [detail.path] } });
      onRevalidated();
    } catch (caught) {
      toast({
        title: 'Rebuild failed',
        description: caught instanceof ApiRequestError ? caught.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setRevalidating(false);
    }
  }

  return (
    <section className="space-y-5 rounded border border-navy/10 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-navy">Meta and keywords</h2>
          <p className="mt-0.5 text-xs text-muted">
            {isProgram
              ? 'Programs are edited as records; meta changes here are saved to the page audit.'
              : `Revision ${detail.revision}. Saving keeps every change in the audit log.`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            loading={revalidating}
            onClick={() => void revalidate()}
            disabled={isProgram}
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Rebuild page
          </Button>
          <Button size="sm" loading={saving} onClick={() => void save()} disabled={isProgram}>
            <Save className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Save draft
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Meta title" htmlFor="seo-title" error={fieldErrors['seo.title']} hint="30–60 characters">
          <Input
            id="seo-title"
            value={title}
            invalid={Boolean(fieldErrors['seo.title'])}
            onChange={(event) => setTitle(event.target.value)}
          />
          <p className={cn('text-xs tabular', title.length > 60 ? 'text-red-600' : 'text-muted')}>
            {title.length} characters
          </p>
        </Field>
        <Field label="Schema type" htmlFor="seo-schema">
          <Select
            id="seo-schema"
            value={schemaType}
            options={SCHEMA_TYPES.map((value) => ({ value, label: value }))}
            onChange={(event) => setSchemaType(event.target.value as SchemaType)}
          />
        </Field>
      </div>

      <Field
        label="Meta description"
        htmlFor="seo-description"
        error={fieldErrors['seo.metaDescription']}
        hint="70–155 characters"
      >
        <Textarea
          id="seo-description"
          rows={3}
          value={metaDescription}
          invalid={Boolean(fieldErrors['seo.metaDescription'])}
          onChange={(event) => setMetaDescription(event.target.value)}
        />
        <p className={cn('text-xs tabular', metaDescription.length > 155 ? 'text-red-600' : 'text-muted')}>
          {metaDescription.length} characters
        </p>
      </Field>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Primary keyword" htmlFor="seo-focus">
          <Input
            id="seo-focus"
            value={focusKeyword}
            onChange={(event) => setFocusKeyword(event.target.value)}
            placeholder="e.g. school robotics lab setup Pakistan"
          />
        </Field>
        <Field label="Secondary keywords" htmlFor="seo-secondary" hint="Comma separated, up to eight">
          <Input
            id="seo-secondary"
            value={secondaryKeywords}
            onChange={(event) => setSecondaryKeywords(event.target.value)}
            placeholder="teacher training, STEM lab consultancy"
          />
        </Field>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Canonical URL" htmlFor="seo-canonical" hint="Leave blank to use the page's own address">
          <Input
            id="seo-canonical"
            value={canonicalUrl}
            onChange={(event) => setCanonicalUrl(event.target.value)}
            placeholder="https://trajectorytraining.org/…"
          />
        </Field>
        <div className="flex items-end">
          <div className="w-full">
            <ToggleControl
              label="Hide from search engines"
              checked={noindex}
              onChange={setNoindex}
              description="Adds noindex. Use only for pages that should not rank."
            />
          </div>
        </div>
      </div>

      {detail.analysis.sections.length > 0 ? (
        <div className="space-y-3 border-t border-navy/8 pt-4">
          <h3 className="text-sm font-semibold text-navy">Section headings</h3>
          <p className="text-xs text-muted">
            Override a section heading without touching the block content. Empty keeps the block&apos;s own
            heading.
          </p>
          <div className="space-y-3">
            {detail.analysis.sections.map((section) => (
              <TextControl
                key={section.id}
                label={`${section.label}${section.visible ? '' : ' (hidden)'}`}
                value={headings[section.id] ?? ''}
                onChange={(value) => setHeadings((current) => ({ ...current, [section.id]: value }))}
                maxLength={90}
                hint={`H${section.headingLevel ?? '—'} · ${section.wordCount} words`}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
