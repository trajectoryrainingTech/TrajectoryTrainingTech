'use client';

import { PageList } from '@/components/admin/page-list';

export default function AdminPagesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">Pages</h1>
        <p className="mt-1 text-sm text-muted">
          Each page is built from ordered sections. Open a page to reorder sections, edit copy and publish.
        </p>
      </header>
      <PageList filterable />
    </div>
  );
}
