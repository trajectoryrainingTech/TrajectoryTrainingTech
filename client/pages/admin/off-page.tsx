import { OffPageWorkspace } from '@/components/admin/off-page-workspace';
import { useHead } from '@/lib/head';

export function AdminOffPagePage() {
  useHead({ title: 'Off-page | Trajectory admin', robots: 'noindex, nofollow' });

  return <OffPageWorkspace />;
}
