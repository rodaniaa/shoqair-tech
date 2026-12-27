import { redirect } from 'next/navigation';
import { getAdminEmail, isSupabaseConfigured } from '@/infrastructure/supabase/config';
import { createSupabaseServerClient } from '@/infrastructure/supabase/server';

export async function getAuthenticatedAdmin() {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user || !user.email) return null;

  const configuredAdmin = getAdminEmail();
  if (configuredAdmin && user.email.toLowerCase() !== configuredAdmin) {
    return null;
  }

  return user;
}

export async function requireAdminUser() {
  const user = await getAuthenticatedAdmin();
  if (!user) redirect('/admin/login');
  return user;
}
