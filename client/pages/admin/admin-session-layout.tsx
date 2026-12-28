import { Outlet } from 'react-router-dom';
import { SessionProvider } from '@/components/admin/session-provider';
import { useHead } from '@/lib/head';

/** Admin session shell: the session lives here so both the login page and the CMS share it. */
export function AdminSessionLayout() {
  useHead({
    title: 'Admin | Trajectory Training & Consultancy',
    robots: 'noindex, nofollow',
  });

  return (
    <SessionProvider>
      <Outlet />
    </SessionProvider>
  );
}
