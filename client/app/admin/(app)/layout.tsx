import { AdminShell } from '@/components/admin/admin-shell';

/** Every authenticated admin screen is wrapped in the guarded shell. */
export default function AdminAppLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
