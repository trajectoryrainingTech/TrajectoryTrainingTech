import { useParams } from 'react-router-dom';
import { PageBuilder } from '@/components/admin/page-builder';
import { useHead } from '@/lib/head';

export function AdminPageBuilderPage() {
  const { slug = '' } = useParams();
  useHead({ title: 'Edit page | Trajectory admin', robots: 'noindex, nofollow' });

  return <PageBuilder slug={slug} />;
}
