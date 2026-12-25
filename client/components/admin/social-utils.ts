import type { ContentCategory, SocialItemStatus, SocialSource } from '@trajectory/shared';

/** Human labels for the five ingestion sources, shared by the queue and the import form. */
export const SOURCE_LABELS: Record<SocialSource, string> = {
  facebook_page: 'Facebook Page',
  facebook_group: 'Facebook Group',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  whatsapp_group: 'WhatsApp Group',
};

export const SOURCE_OPTIONS: Array<{ value: SocialSource; label: string }> = (
  Object.keys(SOURCE_LABELS) as SocialSource[]
).map((value) => ({ value, label: SOURCE_LABELS[value] }));

export const CATEGORY_OPTIONS: Array<{ value: ContentCategory; label: string }> = [
  { value: 'Teacher Training', label: 'Teacher Training' },
  { value: 'Robotics', label: 'Robotics' },
  { value: 'IoT', label: 'IoT' },
  { value: 'STEM', label: 'STEM' },
  { value: 'AI', label: 'AI' },
];

export const STATUS_LABELS: Record<SocialItemStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  published: 'Published',
};

export function sourceLabel(source: SocialSource): string {
  return SOURCE_LABELS[source] ?? source;
}

export function statusTone(status: SocialItemStatus): 'neutral' | 'royal' | 'teal' | 'outline' {
  if (status === 'published') return 'teal';
  if (status === 'approved') return 'royal';
  if (status === 'rejected') return 'outline';
  return 'neutral';
}

/** Shorten a caption for list rows without cutting mid-word. */
export function clampText(value: string, max = 200): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export type PreviewResult = { ok: true; count: number } | { ok: false; error: string };

const ARRAY_KEYS = ['items', 'posts', 'data', 'media', 'statuses', 'entries'];

/**
 * Light client-side preview so an editor sees the row count (or a parse error) before an
 * import is committed. The server does the authoritative parse and validation.
 */
export function previewPaste(raw: string, method: 'json_paste' | 'csv_paste'): PreviewResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: 'Paste the export content first.' };

  if (method === 'csv_paste') {
    const rows = trimmed
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (rows.length < 2) {
      return { ok: false, error: 'The CSV needs a header row and at least one post.' };
    }
    return { ok: true, count: rows.length - 1 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'That JSON could not be parsed — check for a missing comma or quote.' };
  }
  if (Array.isArray(parsed)) return { ok: true, count: parsed.length };
  if (parsed && typeof parsed === 'object') {
    const object = parsed as Record<string, unknown>;
    for (const key of ARRAY_KEYS) {
      if (Array.isArray(object[key])) return { ok: true, count: (object[key] as unknown[]).length };
    }
    return { ok: true, count: 1 };
  }
  return { ok: false, error: 'That payload did not contain any posts.' };
}
