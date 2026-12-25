import type { Metadata } from 'next';
import { PageBuilder } from '@/components/admin/page-builder';

export const metadata: Metadata = { title: 'Edit page' };

export default async function BuilderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PageBuilder slug={slug} />;
}
