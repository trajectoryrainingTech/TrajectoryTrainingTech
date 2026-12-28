import { Outlet } from 'react-router-dom';
import { AdminShell } from '@/components/admin/admin-shell';

/** Signed-in CMS shell: sidebar navigation around the routed workspace. */
export function AdminShellLayout() {
  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}
