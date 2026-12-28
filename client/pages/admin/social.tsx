import { SocialWorkspace } from '@/components/admin/social-workspace';
import { useHead } from '@/lib/head';

export function AdminSocialPage() {
  useHead({ title: 'Social queue | Trajectory admin', robots: 'noindex, nofollow' });

  return <SocialWorkspace />;
}
