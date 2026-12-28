'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  ArrowLeft,
  ExternalLink,
  History,
  Loader2,
  MoveVertical,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  UploadCloud,
} from 'lucide-react';
import {
  sectionCatalog,
  sectionOrder,
  defaultSectionData,
  site,
  type AdminPageDetail,
  type PageSeo,
  type SectionBlock,
  type SectionType,
} from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { useSession } from './session-provider';
import { SectionCard } from './section-card';
import { VersionDrawer } from './version-drawer';
import { PageSettingsDrawer } from './page-settings-drawer';

function newSectionId(type: SectionType): string {
  return `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function publicPath(slug: string): string {
  return slug === 'home' ? '/' : `/${slug}`;
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) return error.message;
  return 'Something went wrong. Try again.';
}

export function PageBuilder({ slug }: { slug: string }) {
  const { admin } = useSession();
  const { toast } = useToast();
  const canEdit = admin?.role === 'owner' || admin?.role === 'editor';

  const [page, setPage] = useState<AdminPageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<AdminPageDetail>(`/admin/pages/${encodeURIComponent(slug)}`);
      setPage(data);
      setDirty(false);
      setLoadError(null);
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  const sectionIds = useMemo(() => page?.sections.map((section) => section.id) ?? [], [page]);
  const availableTypes = useMemo(
    () => sectionOrder.filter((type) => !page?.sections.some((section) => section.type === type)),
    [page],
  );

  function updateSections(updater: (sections: SectionBlock[]) => SectionBlock[]) {
    setPage((current) => (current ? { ...current, sections: updater(current.sections) } : current));
    setDirty(true);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    updateSections((sections) => {
      const from = sections.findIndex((section) => section.id === active.id);
      const to = sections.findIndex((section) => section.id === over.id);
      if (from === -1 || to === -1) return sections;
      return arrayMove(sections, from, to).map((section, index) => ({ ...section, order: index }));
    });
  }

  function addSection(type: SectionType) {
    updateSections((sections) => [
      ...sections,
      {
        id: newSectionId(type),
        type,
        order: sections.length,
        visible: true,
        data: structuredClone(defaultSectionData[type]) as SectionBlock['data'],
      },
    ]);
  }

  function removeSection(id: string) {
    updateSections((sections) =>
      sections.filter((section) => section.id !== id).map((section, index) => ({ ...section, order: index })),
    );
  }

  function patchPageSettings(patch: { title?: string; seo?: Partial<PageSeo> }) {
    setPage((current) =>
      current
        ? {
            ...current,
            title: patch.title ?? current.title,
            seo: patch.seo ? ({ ...current.seo, ...patch.seo } as PageSeo) : current.seo,
          }
        : current,
    );
    setDirty(true);
  }

  /** Returns the saved page, or null when the save failed (a toast has already been shown). */
  const persist = useCallback(
    async (target: AdminPageDetail): Promise<AdminPageDetail | null> => {
      setSaving(true);
      try {
        const updated = await apiFetch<AdminPageDetail>(`/admin/pages/${encodeURIComponent(slug)}`, {
          method: 'PATCH',
          body: {
            revision: target.revision,
            title: target.title,
            sections: target.sections,
            seo: target.seo,
          },
        });
        setPage(updated);
        setDirty(false);
        return updated;
      } catch (error) {
        toast({ title: 'Could not save', description: errorMessage(error), tone: 'error' });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [slug, toast],
  );

  async function handleSave() {
    if (!page) return;
    const saved = await persist(page);
    if (saved) toast({ title: 'Draft saved', tone: 'success' });
  }

  async function handlePublish() {
    if (!page) return;
    setPublishing(true);
    try {
      if (dirty) {
        const saved = await persist(page);
        if (!saved) return;
      }
      const result = await apiFetch<{ page: AdminPageDetail }>(
        `/admin/pages/${encodeURIComponent(slug)}/publish`,
        { method: 'POST', body: { note: '' } },
      );
      setPage(result.page);
      setDirty(false);
      toast({
        title: 'Published',
        description: `Revision ${result.page.revision} is now live.`,
        tone: 'success',
      });
    } catch (error) {
      toast({ title: 'Could not publish', description: errorMessage(error), tone: 'error' });
    } finally {
      setPublishing(false);
    }
  }

  async function handleDiscard() {
    if (!page) return;
    if (!window.confirm('Discard the current draft and reload the last published version?')) return;
    try {
      const restored = await apiFetch<AdminPageDetail>(
        `/admin/pages/${encodeURIComponent(slug)}/discard`,
        { method: 'POST', body: {} },
      );
      setPage(restored);
      setDirty(false);
      toast({ title: 'Draft discarded', tone: 'info' });
    } catch (error) {
      toast({ title: 'Could not discard the draft', description: errorMessage(error), tone: 'error' });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading the page builder…
      </div>
    );
  }

  if (loadError || !page) {
    return (
      <div className="rounded border border-navy/10 bg-white p-6">
        <p className="text-sm text-red-600">{loadError ?? 'That page could not be loaded.'}</p>
        <div className="mt-4 flex gap-3">
          <Button variant="outline" size="sm" onClick={() => void load()}>
            Try again
          </Button>
          <Link to="/admin/pages" className="text-sm text-royal underline-offset-2 hover:underline">
            Back to pages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-navy/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/pages"
            className="flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Pages
          </Link>
          <span className="text-muted/40">/</span>
          <h1 className="text-lg font-semibold text-navy">{page.title}</h1>
          <Badge tone={page.status === 'published' ? 'teal' : 'neutral'}>{page.status}</Badge>
          <span className="text-xs text-muted tabular">rev {page.revision}</span>
          {dirty ? <Badge tone="royal">Unsaved changes</Badge> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            Page settings
          </Button>
          <Button variant="outline" size="sm" onClick={() => setVersionsOpen(true)}>
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            History
          </Button>
          <a
            href={`${site.url}${publicPath(slug)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-sm border border-navy/20 bg-white px-3 py-2 text-sm text-navy transition-colors hover:border-navy/40 hover:bg-surface"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            View live
          </a>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDiscard}
              disabled={!canEdit || saving || publishing}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Discard draft
            </Button>
            <Button variant="outline" size="sm" onClick={handleSave} loading={saving} disabled={!canEdit || publishing || !dirty}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save draft
            </Button>
            <Button size="sm" onClick={handlePublish} loading={publishing} disabled={!canEdit || saving}>
              <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              Publish
            </Button>
          </div>
        </div>

        {!canEdit ? (
          <p className="rounded-sm border border-navy/12 bg-surface px-3 py-2 text-xs text-muted">
            Your role can view this page but not change it.
          </p>
        ) : null}
      </div>

      {page.hasUnpublishedChanges && page.hasPublished ? (
        <p className="rounded-sm border border-teal/30 bg-teal/8 px-3 py-2 text-xs text-royal">
          The draft differs from what is currently live. Publish to ship these changes.
        </p>
      ) : null}

      <div>
        <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.1em] text-muted">
          <MoveVertical className="h-3.5 w-3.5" aria-hidden="true" />
          Drag to reorder · {page.sections.length} sections
        </div>

        {page.sections.length === 0 ? (
          <div className="rounded border border-dashed border-navy/20 bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-navy">This page has no sections yet.</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Add a section below to start building. Sections are stored in order and can be hidden
              without deleting their content.
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {page.sections.map((section, index) => (
                  <div key={section.id} className="relative">
                    <SectionCard
                      section={section}
                      onChange={(next) =>
                        updateSections((sections) =>
                          sections.map((entry) => (entry.id === section.id ? next : entry)),
                        )
                      }
                      defaultOpen={index === 0 && page.sections.length === 1}
                    />
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() => removeSection(section.id)}
                        className="absolute -right-2 -top-2 hidden rounded-full border border-navy/15 bg-white px-2 py-0.5 text-[11px] text-muted shadow-card transition-colors hover:border-red-300 hover:text-red-600 sm:block"
                        aria-label={`Remove ${sectionCatalog[section.type].label} section`}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {availableTypes.length > 0 && canEdit ? (
        <div className="rounded border border-navy/10 bg-white p-4">
          <p className="mb-3 text-xs uppercase tracking-[0.1em] text-muted">Add a section</p>
          <div className="flex flex-wrap gap-2">
            {availableTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addSection(type)}
                className={cn(
                  'flex items-center gap-1.5 rounded-sm border border-navy/15 px-3 py-2 text-sm text-navy transition-colors',
                  'hover:border-royal/40 hover:bg-royal/5',
                )}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {sectionCatalog[type].label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <VersionDrawer
        open={versionsOpen}
        onClose={() => setVersionsOpen(false)}
        slug={slug}
        onRestored={(restored) => {
          setPage(restored);
          setDirty(true);
        }}
      />

      <PageSettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        page={page}
        onPatch={patchPageSettings}
      />
    </div>
  );
}
