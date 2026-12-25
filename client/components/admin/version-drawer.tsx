'use client';

import { useCallback, useEffect, useState } from 'react';
import { History, Loader2, RotateCcw } from 'lucide-react';
import type { AdminPageDetail, PageVersionSummary } from '@trajectory/shared';
import { ApiRequestError, apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Drawer } from '@/components/ui/drawer';
import { useToast } from '@/components/ui/toast';

/**
 * Rollback list. Restoring a version only replaces the working draft — the change is
 * not live until the page is published again, so a mistake here is recoverable.
 */
export function VersionDrawer({
  open,
  onClose,
  slug,
  onRestored,
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  onRestored: (page: AdminPageDetail) => void;
}) {
  const { toast } = useToast();
  const [versions, setVersions] = useState<PageVersionSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setVersions(null);
    try {
      const data = await apiFetch<PageVersionSummary[]>(
        `/admin/pages/${encodeURIComponent(slug)}/versions`,
      );
      setVersions(data);
    } catch (caught) {
      setError(caught instanceof ApiRequestError ? caught.message : 'Could not load version history.');
    }
  }, [slug]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  async function restore(version: PageVersionSummary) {
    setRestoringId(version.id);
    try {
      const page = await apiFetch<AdminPageDetail>(
        `/admin/pages/${encodeURIComponent(slug)}/rollback`,
        { method: 'POST', body: { versionId: version.id } },
      );
      onRestored(page);
      toast({
        title: `Restored revision ${version.revision}`,
        description: 'The draft now matches that version. Publish to make it live.',
        tone: 'success',
      });
      onClose();
    } catch (caught) {
      toast({
        title: 'Could not restore that version',
        description: caught instanceof ApiRequestError ? caught.message : 'Unexpected error.',
        tone: 'error',
      });
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Version history"
      description="Every publish is kept. Restoring replaces the draft only."
      width="lg"
    >
      {versions === null && !error ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading history…
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {versions && versions.length === 0 ? (
        <div className="rounded-sm border border-dashed border-navy/15 px-4 py-8 text-center">
          <History className="mx-auto h-5 w-5 text-muted/60" aria-hidden="true" />
          <p className="mt-2 text-sm text-muted">Nothing has been published yet.</p>
        </div>
      ) : null}

      <ul className="space-y-3">
        {versions?.map((version) => (
          <li
            key={version.id}
            className="flex flex-col gap-3 rounded border border-navy/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="royal">Revision {version.revision}</Badge>
                <span className="text-xs text-muted">{formatDate(version.createdAt)}</span>
                <span className="text-xs text-muted">· {version.sectionCount} sections</span>
              </div>
              <p className="mt-1.5 truncate text-sm font-medium text-navy">{version.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {version.note}
                {version.publishedBy ? ` — ${version.publishedBy}` : ''}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => restore(version)}
              loading={restoringId === version.id}
              disabled={restoringId !== null}
              className="shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore draft
            </Button>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
