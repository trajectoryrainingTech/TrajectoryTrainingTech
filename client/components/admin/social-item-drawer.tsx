'use client';

import { useEffect, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import type { ContentCategory, MediaAsset, SocialItem } from '@trajectory/shared';
import { API_BASE_URL, ApiRequestError, apiFetch } from '@/lib/api';
import { Drawer } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { StringListControl, ToggleControl } from './field-controls';
import { CATEGORY_OPTIONS, SOURCE_LABELS } from './social-utils';

interface Draft {
  title: string;
  text: string;
  excerpt: string;
  permalink: string;
  category: '' | ContentCategory;
  tags: string[];
  featured: boolean;
  programSlug: string;
  ctaLabel: string;
  ctaUrl: string;
  postedAt: string;
  mediaIds: string[];
  mediaAlt: string;
}

function toDraft(item: SocialItem): Draft {
  return {
    title: item.title ?? '',
    text: item.text,
    excerpt: item.excerpt ?? '',
    permalink: item.permalink ?? '',
    category: item.category ?? '',
    tags: item.tags ?? [],
    featured: Boolean(item.featured),
    programSlug: item.programSlug ?? '',
    ctaLabel: item.ctaLabel ?? '',
    ctaUrl: item.ctaUrl ?? '',
    postedAt: item.postedAt ? item.postedAt.slice(0, 10) : '',
    mediaIds: item.mediaIds ?? [],
    mediaAlt: item.mediaAlt ?? '',
  };
}

export function SocialItemDrawer({
  open,
  onClose,
  item,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  item: SocialItem | null;
  onSaved: (item: SocialItem) => void;
}) {
  const { toast } = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open && item) {
      setDraft(toDraft(item));
      setError(null);
      setFieldErrors({});
    }
  }, [open, item]);

  if (!item || !draft) {
    return <Drawer open={open} onClose={onClose} title="Edit post" width="lg">{null}</Drawer>;
  }

  // Stable aliases: narrowing of `item`/`draft` is not carried into the handlers below.
  const activeItem = item;
  const activeDraft = draft;
  const mediaId = activeDraft.mediaIds[0] ?? null;
  const altMissing = Boolean(mediaId) && activeDraft.mediaAlt.trim().length < 8;

  function patch(next: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...next } : current));
  }

  async function uploadImage(file: File) {
    if (activeDraft.mediaAlt.trim().length < 8) {
      setFieldErrors({ mediaAlt: 'Write at least 8 characters describing the image first.' });
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('alt', activeDraft.mediaAlt.trim());
      const asset = await apiFetch<MediaAsset>('/media', { method: 'POST', body });
      patch({ mediaIds: [asset.id] });
      setFieldErrors({});
      toast({ title: 'Image attached', tone: 'success' });
    } catch (caught) {
      const message =
        caught instanceof ApiRequestError ? caught.message : 'The image could not be uploaded.';
      setError(message);
      toast({ title: 'Upload failed', description: message, tone: 'error' });
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (activeDraft.text.trim().length < 5) {
      setFieldErrors({ text: 'The post text needs at least 5 characters.' });
      return;
    }
    if (altMissing) {
      setFieldErrors({ mediaAlt: 'Alt text is required when an image is attached.' });
      return;
    }
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      const saved = await apiFetch<SocialItem>(`/admin/social/${activeItem.id}`, {
        method: 'PATCH',
        body: {
          title: activeDraft.title,
          text: activeDraft.text,
          excerpt: activeDraft.excerpt,
          permalink: activeDraft.permalink,
          category: activeDraft.category || null,
          tags: activeDraft.tags.map((tag) => tag.trim()).filter(Boolean),
          featured: activeDraft.featured,
          programSlug: activeDraft.programSlug,
          ctaLabel: activeDraft.ctaLabel,
          ctaUrl: activeDraft.ctaUrl,
          postedAt: activeDraft.postedAt,
          mediaIds: activeDraft.mediaIds,
          mediaAlt: activeDraft.mediaAlt,
        },
      });
      onSaved(saved);
      toast({ title: 'Post updated', tone: 'success' });
      onClose();
    } catch (caught) {
      let message = 'The post could not be saved.';
      if (caught instanceof ApiRequestError) {
        setFieldErrors(caught.fields ?? {});
        message = caught.message;
      }
      setError(message);
      toast({ title: 'Save failed', description: message, tone: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Edit post"
      description={`${SOURCE_LABELS[item.source]} · ${item.status}`}
      width="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted">Changes stay in the queue until you publish.</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button size="sm" loading={saving} onClick={() => void save()}>
              Save changes
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {error ? (
          <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        <Field
          label="Post text"
          htmlFor="social-text"
          required
          error={fieldErrors.text}
          hint="The caption as captured. Edit for clarity, but keep the meaning intact."
        >
          <Textarea
            id="social-text"
            rows={5}
            value={draft.text}
            invalid={Boolean(fieldErrors.text)}
            onChange={(event) => patch({ text: event.target.value })}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Heading" htmlFor="social-title" error={fieldErrors.title}>
            <Input
              id="social-title"
              value={draft.title}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="Shown instead of the raw caption"
            />
          </Field>
          <Field label="Category" htmlFor="social-category" error={fieldErrors.category} hint="Required before publishing.">
            <Select
              id="social-category"
              value={draft.category}
              placeholder="Uncategorised"
              onChange={(event) => patch({ category: event.target.value as '' | ContentCategory })}
              options={CATEGORY_OPTIONS}
            />
          </Field>
        </div>

        <Field label="Excerpt" htmlFor="social-excerpt" error={fieldErrors.excerpt} hint="Used on cards and in meta descriptions.">
          <Textarea
            id="social-excerpt"
            rows={2}
            value={draft.excerpt}
            onChange={(event) => patch({ excerpt: event.target.value })}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Original permalink" htmlFor="social-permalink" error={fieldErrors.permalink}>
            <Input
              id="social-permalink"
              value={draft.permalink}
              onChange={(event) => patch({ permalink: event.target.value })}
              placeholder="https://…"
            />
          </Field>
          <Field label="Posted date" htmlFor="social-posted" error={fieldErrors.postedAt}>
            <Input
              id="social-posted"
              type="date"
              value={draft.postedAt}
              onChange={(event) => patch({ postedAt: event.target.value })}
            />
          </Field>
        </div>

        <StringListControl
          label="Tags"
          items={draft.tags}
          onChange={(tags) => patch({ tags })}
          addLabel="Add tag"
          placeholder="workshop, grade 8"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="CTA button text" htmlFor="social-ctalabel" error={fieldErrors.ctaLabel}>
            <Input
              id="social-ctalabel"
              value={draft.ctaLabel}
              onChange={(event) => patch({ ctaLabel: event.target.value })}
              placeholder="Book a session"
            />
          </Field>
          <Field label="CTA link" htmlFor="social-ctaurl" error={fieldErrors.ctaUrl}>
            <Input
              id="social-ctaurl"
              value={draft.ctaUrl}
              onChange={(event) => patch({ ctaUrl: event.target.value })}
              placeholder="/contact or https://…"
            />
          </Field>
        </div>

        <Field
          label="Link to a program"
          htmlFor="social-program"
          error={fieldErrors.programSlug}
          hint="Optional program slug, e.g. robotics-foundations."
        >
          <Input
            id="social-program"
            value={draft.programSlug}
            onChange={(event) => patch({ programSlug: event.target.value })}
            placeholder="robotics-foundations"
          />
        </Field>

        <ToggleControl
          label="Feature this post"
          checked={draft.featured}
          onChange={(featured) => patch({ featured })}
          description="Featured posts sort to the top of the community showcase."
        />

        <div className="space-y-3 border-t border-navy/10 pt-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-navy">Image</h3>
            {mediaId ? <Badge tone="teal">Attached</Badge> : <Badge tone="outline">None</Badge>}
          </div>

          {mediaId ? (
            <div className="flex items-start gap-4">
              {/* Plain <img>: the API streams GridFS bytes and the next/image loader cannot optimise them. */}
              <img
                src={`${API_BASE_URL}/api/media/${mediaId}`}
                alt={draft.mediaAlt || 'Attached image'}
                className="h-24 w-24 rounded border border-navy/10 object-cover"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => patch({ mediaIds: [], mediaAlt: '' })}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove image
              </Button>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-xs text-muted">
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              No image attached.
            </p>
          )}

          <Field
            label="Image alt text"
            htmlFor="social-alt"
            required={Boolean(mediaId)}
            error={fieldErrors.mediaAlt}
            hint="Required whenever an image is attached — it is a publish gate."
          >
            <Input
              id="social-alt"
              value={draft.mediaAlt}
              invalid={Boolean(fieldErrors.mediaAlt)}
              onChange={(event) => patch({ mediaAlt: event.target.value })}
              placeholder="Students wiring a line-following robot in the lab"
            />
          </Field>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-navy/20 bg-white px-3 py-2 text-sm text-navy transition-colors hover:border-navy/40 hover:bg-surface">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4" aria-hidden="true" />
            )}
            {mediaId ? 'Replace image' : 'Upload image'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
              className="sr-only"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadImage(file);
                event.target.value = '';
              }}
            />
          </label>
        </div>
      </div>
    </Drawer>
  );
}
