'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, Eye, EyeOff, GripVertical, Settings2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { sectionCatalog } from '@trajectory/shared';
import type { SectionBlock, StyleOverrides } from '@trajectory/shared';
import { Badge } from '@/components/ui/badge';
import { TextAreaControl, TextControl, ToggleControl, SelectControl } from './field-controls';
import { SectionEditor } from './section-editors';

type TabKey = 'content' | 'style' | 'seo';

type ColorToken = NonNullable<StyleOverrides['background']>;
type SpacingToken = NonNullable<StyleOverrides['spacingTop']>;
type LayoutToken = NonNullable<StyleOverrides['layout']>;

const colorOptions: Array<{ value: ColorToken; label: string }> = [
  { value: 'inherit', label: 'Inherit' },
  { value: 'navy', label: 'Deep navy' },
  { value: 'royal', label: 'Royal blue' },
  { value: 'teal', label: 'Teal cyan' },
  { value: 'white', label: 'White' },
];

const spacingOptions: Array<{ value: SpacingToken; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra large' },
];

const layoutOptions: Array<{ value: LayoutToken; label: string }> = [
  { value: 'full', label: 'Full width' },
  { value: 'split', label: 'Two columns' },
  { value: 'grid', label: 'Grid' },
];

function StylePanel({
  value,
  onChange,
}: {
  value: StyleOverrides;
  onChange: (next: StyleOverrides) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Token names only — the palette stays inside the four brand colours, so nothing here can break
        contrast or brand consistency.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectControl
          label="Background"
          value={value.background ?? 'inherit'}
          onChange={(background) => onChange({ ...value, background })}
          options={colorOptions}
        />
        <SelectControl
          label="Text colour"
          value={value.textColor ?? 'inherit'}
          onChange={(textColor) => onChange({ ...value, textColor })}
          options={colorOptions}
        />
        <SelectControl
          label="Spacing above"
          value={value.spacingTop ?? 'md'}
          onChange={(spacingTop) => onChange({ ...value, spacingTop })}
          options={spacingOptions}
        />
        <SelectControl
          label="Spacing below"
          value={value.spacingBottom ?? 'md'}
          onChange={(spacingBottom) => onChange({ ...value, spacingBottom })}
          options={spacingOptions}
        />
        <SelectControl
          label="Layout"
          value={value.layout ?? 'full'}
          onChange={(layout) => onChange({ ...value, layout })}
          options={layoutOptions}
        />
      </div>
      <ToggleControl
        label="Accent rule"
        checked={Boolean(value.accentRule)}
        onChange={(accentRule) => onChange({ ...value, accentRule })}
        description="Thin teal rule above the heading."
      />
    </div>
  );
}

function SeoPanel({
  value,
  onChange,
}: {
  value: NonNullable<SectionBlock['blockSeo']>;
  onChange: (next: NonNullable<SectionBlock['blockSeo']>) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Overrides for this block only. Empty fields fall back to the page-level meta.
      </p>
      <TextControl
        label="Section heading (for the outline)"
        value={value.heading ?? ''}
        onChange={(heading) => onChange({ ...value, heading })}
        maxLength={90}
      />
      <TextControl
        label="Focus keyword"
        value={value.focusKeyword ?? ''}
        onChange={(focusKeyword) => onChange({ ...value, focusKeyword })}
        maxLength={60}
      />
      <TextControl
        label="Title override"
        value={value.title ?? ''}
        onChange={(title) => onChange({ ...value, title })}
        maxLength={70}
      />
      <TextAreaControl
        label="Meta description override"
        value={value.metaDescription ?? ''}
        onChange={(metaDescription) => onChange({ ...value, metaDescription })}
        rows={2}
      />
      <ToggleControl
        label="No-index this block"
        checked={Boolean(value.noindex)}
        onChange={(noindex) => onChange({ ...value, noindex })}
        description="Rarely needed — use it for internal or duplicated blocks."
      />
    </div>
  );
}

export function SectionCard({
  section,
  onChange,
  defaultOpen = false,
}: {
  section: SectionBlock;
  onChange: (next: SectionBlock) => void;
  defaultOpen?: boolean;
}) {
  const catalog = sectionCatalog[section.type];
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<TabKey>('content');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  function patch(next: Partial<SectionBlock>) {
    onChange({ ...section, ...next });
  }

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'content', label: 'Content' },
    { key: 'style', label: 'Style' },
    { key: 'seo', label: 'SEO' },
  ];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'rounded border bg-white shadow-card',
        isDragging ? 'border-teal ring-2 ring-teal/30' : 'border-navy/10',
        !section.visible && 'opacity-70',
      )}
    >
      <div className="flex items-start gap-3 px-3 py-3 sm:px-4">
        <button
          type="button"
          className="mt-0.5 cursor-grab touch-none rounded-sm p-1 text-muted/60 hover:bg-navy/5 hover:text-navy active:cursor-grabbing"
          aria-label={`Reorder ${catalog.label}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="min-w-0 flex-1 text-left"
          aria-expanded={open}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-navy">{catalog.label}</span>
            <Badge tone="outline" className="uppercase tracking-[0.08em]">
              {catalog.group}
            </Badge>
            {!section.visible ? <Badge tone="neutral">Hidden</Badge> : null}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-muted">{catalog.description}</p>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => patch({ visible: !section.visible })}
            className="rounded-sm p-1.5 text-muted hover:bg-navy/5 hover:text-navy"
            aria-label={section.visible ? `Hide ${catalog.label}` : `Show ${catalog.label}`}
            aria-pressed={section.visible}
          >
            {section.visible ? (
              <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="rounded-sm p-1.5 text-muted hover:bg-navy/5 hover:text-navy"
            aria-label={open ? 'Collapse section' : 'Expand section'}
          >
            <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-navy/10">
          <div className="flex items-center gap-1 border-b border-navy/10 px-3 py-2 sm:px-4" role="tablist">
            <Settings2 className="mr-1 h-3.5 w-3.5 text-muted/60" aria-hidden="true" />
            {tabs.map((entry) => (
              <button
                key={entry.key}
                type="button"
                role="tab"
                aria-selected={tab === entry.key}
                onClick={() => setTab(entry.key)}
                className={cn(
                  'rounded-sm px-2.5 py-1 text-xs font-medium transition-colors',
                  tab === entry.key ? 'bg-navy/6 text-navy' : 'text-muted hover:text-navy',
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="px-3 py-4 sm:px-4">
            {tab === 'content' ? (
              <SectionEditor
                type={section.type}
                data={section.data}
                onChange={(data) => patch({ data })}
              />
            ) : null}
            {tab === 'style' ? (
              <StylePanel value={section.styleOverrides ?? {}} onChange={(styleOverrides) => patch({ styleOverrides })} />
            ) : null}
            {tab === 'seo' ? (
              <SeoPanel value={section.blockSeo ?? {}} onChange={(blockSeo) => patch({ blockSeo })} />
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
