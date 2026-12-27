import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { BannersManager } from '@/presentation/admin/BannersManager';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إدارة البنرات' };

export default async function AdminBannersPage() {
  const repos = await getServerRepositories();
  const banners = await repos.banners.listAll(true);
  return <BannersManager initialBanners={banners} />;
}
