import { SeoWorkspace } from '@/components/admin/seo-workspace';
import { useHead } from '@/lib/head';

export function AdminSeoPage() {
  useHead({ title: 'SEO | Trajectory admin', robots: 'noindex, nofollow' });

  return <SeoWorkspace />;
}
