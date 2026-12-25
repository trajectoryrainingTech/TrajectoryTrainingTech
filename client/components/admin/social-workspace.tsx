'use client';

import { useState } from 'react';
import { Inbox, Layers, Link2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { SocialImportTab } from './social-import-tab';
import { SocialQueue } from './social-queue';
import { SocialChannelsTab } from './social-channels-tab';

type Tab = 'queue' | 'import' | 'channels';

const TABS: Array<{ value: Tab; label: string; icon: typeof Inbox }> = [
  { value: 'queue', label: 'Review queue', icon: Inbox },
  { value: 'import', label: 'Import', icon: Layers },
  { value: 'channels', label: 'Channels', icon: Link2 },
];

/**
 * Social curation workspace. Kept as three isolated tabs so an editor reviewing posts is
 * not distracted by the import or channel forms, and each tab owns its own data loading.
 */
export function SocialWorkspace() {
  const [tab, setTab] = useState<Tab>('queue');
  // Bumped after an import so the queue refetches without a full page reload.
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy">Social queue</h1>
          <p className="mt-1 text-sm text-muted">
            Import posts from your Meta, LinkedIn and Instagram exports, then curate them before they reach the
            community page. Nothing is public until you publish it.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-navy/10" role="tablist" aria-label="Social sections">
          {TABS.map((entry) => {
            const Icon = entry.icon;
            const active = tab === entry.value;
            return (
              <button
                key={entry.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(entry.value)}
                className={cn(
                  '-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'border-royal text-navy'
                    : 'border-transparent text-muted hover:border-navy/20 hover:text-navy',
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                {entry.label}
              </button>
            );
          })}
        </div>
      </header>

      {tab === 'queue' ? <SocialQueue reloadKey={reloadKey} /> : null}
      {tab === 'import' ? <SocialImportTab onImported={() => setReloadKey((key) => key + 1)} /> : null}
      {tab === 'channels' ? <SocialChannelsTab /> : null}
    </div>
  );
}
