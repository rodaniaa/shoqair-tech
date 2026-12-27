import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { SettingsForm } from '@/presentation/admin/SettingsForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إعدادات المتجر' };

export default async function AdminSettingsPage() {
  const repos = await getServerRepositories();
  const settings = await repos.settings.get();
  return <SettingsForm initialSettings={settings} />;
}
