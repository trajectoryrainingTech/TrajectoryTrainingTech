'use client';

import { useId, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Input, Textarea } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/** Shared label + hint wrapper for the builder. Deliberately quieter than the public Field. */
function ControlShell({
  label,
  hint,
  htmlFor,
  aside,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted"
        >
          {label}
        </label>
        {aside}
      </div>
      {children}
      {hint ? <p className="text-xs text-muted/80">{hint}</p> : null}
    </div>
  );
}

export function TextControl({
  label,
  value,
  onChange,
  hint,
  placeholder,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <ControlShell
      label={label}
      hint={hint}
      htmlFor={id}
      aside={
        maxLength ? (
          <span className={cn('text-[11px] tabular', value.length > maxLength ? 'text-red-600' : 'text-muted/70')}>
            {value.length}/{maxLength}
          </span>
        ) : undefined
      }
    >
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength ? maxLength + 20 : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </ControlShell>
  );
}

export function TextAreaControl({
  label,
  value,
  onChange,
  hint,
  rows = 4,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <ControlShell
      label={label}
      hint={hint}
      htmlFor={id}
      aside={
        maxLength ? (
          <span
            className={cn('text-[11px] tabular', value.length > maxLength ? 'text-red-600' : 'text-muted/70')}
          >
            {value.length}/{maxLength}
          </span>
        ) : undefined
      }
    >
      <Textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </ControlShell>
  );
}

/** A link with a label and target. `external` only changes the rendered rel/target. */
export function LinkControl({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: { label: string; href: string; external?: boolean } | undefined;
  onChange: (value: { label: string; href: string; external?: boolean } | undefined) => void;
  hint?: string;
}) {
  const current = value ?? { label: '', href: '' };
  return (
    <ControlShell
      label={label}
      hint={hint}
      aside={
        value ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-[11px] text-muted underline-offset-2 hover:text-red-600 hover:underline"
          >
            Remove
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChange({ label: '', href: '' })}
            className="text-[11px] text-royal underline-offset-2 hover:underline"
          >
            Add
          </button>
        )
      }
    >
      {value ? (
        <div className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              aria-label={`${label} button text`}
              value={current.label}
              placeholder="Button text"
              onChange={(event) => onChange({ ...current, label: event.target.value })}
            />
            <Input
              aria-label={`${label} link target`}
              value={current.href}
              placeholder="/contact or https://…"
              onChange={(event) => onChange({ ...current, href: event.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={Boolean(current.external)}
              onChange={(event) => onChange({ ...current, external: event.target.checked })}
              className="h-3.5 w-3.5 accent-teal"
            />
            Opens in a new tab (external link)
          </label>
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-navy/15 px-3 py-2 text-xs text-muted">
          No link set.
        </p>
      )}
    </ControlShell>
  );
}

/** Editable list of plain strings with reorder + remove. */
export function StringListControl({
  label,
  items,
  onChange,
  addLabel = 'Add item',
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
  placeholder?: string;
}) {
  function update(index: number, value: string) {
    onChange(items.map((item, i) => (i === index ? value : item)));
  }
  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved as string);
    onChange(next);
  }
  return (
    <ControlShell label={label}>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={item}
              placeholder={placeholder}
              onChange={(event) => update(index, event.target.value)}
            />
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                aria-label="Move up"
                disabled={index === 0}
                onClick={() => move(index, -1)}
                className="rounded-sm p-1.5 text-muted hover:bg-navy/5 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
                className="rounded-sm p-1.5 text-muted hover:bg-navy/5 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Remove item"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                className="rounded-sm p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, ''])}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {addLabel}
        </Button>
      </div>
    </ControlShell>
  );
}

/**
 * Repeatable block editor for arrays of objects (tracks, lab items, FAQ rows).
 * `children` is a render function that receives the item and a partial updater so each
 * editor stays declarative.
 */
export function RepeatableList<T>({
  label,
  items,
  onChange,
  createItem,
  children,
  titleOf,
  addLabel,
  emptyLabel,
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  children: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
  titleOf: (item: T, index: number) => string;
  addLabel: string;
  emptyLabel?: string;
}) {
  function updateAt(index: number, patch: Partial<T>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }
  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved as T);
    onChange(next);
  }
  return (
    <ControlShell label={label}>
      <div className="space-y-3">
        {items.length === 0 && emptyLabel ? (
          <p className="rounded-sm border border-dashed border-navy/15 px-3 py-3 text-xs text-muted">
            {emptyLabel}
          </p>
        ) : null}
        {items.map((item, index) => (
          <div key={index} className="rounded-sm border border-navy/12 bg-surface/60 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted/50" aria-hidden="true" />
                <Badge tone="outline" className="truncate normal-case tracking-normal">
                  {titleOf(item, index) || `Item ${index + 1}`}
                </Badge>
              </div>
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  className="rounded-sm p-1 text-muted hover:bg-navy/5 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                  className="rounded-sm p-1 text-muted hover:bg-navy/5 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() => onChange(items.filter((_, i) => i !== index))}
                  className="rounded-sm p-1 text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="space-y-3">{children(item, (patch) => updateAt(index, patch), index)}</div>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, createItem()])}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {addLabel}
        </Button>
      </div>
    </ControlShell>
  );
}

export function ToggleControl({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-sm border border-navy/12 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-navy">{label}</p>
        {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-teal' : 'bg-navy/20',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}

export function SelectControl<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  hint?: string;
}) {
  const id = useId();
  return (
    <ControlShell label={label} hint={hint} htmlFor={id}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-11 w-full rounded-sm border border-navy/15 bg-white px-3 text-sm text-ink focus:border-royal focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </ControlShell>
  );
}
