import { requireAdminUser } from '@/infrastructure/supabase/adminGuard';
import { AdminShell } from '@/presentation/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminUser();
  return <AdminShell adminEmail={user.email ?? ''}>{children}</AdminShell>;
}
