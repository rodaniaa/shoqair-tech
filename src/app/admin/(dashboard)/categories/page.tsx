import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { CategoriesManager } from '@/presentation/admin/CategoriesManager';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إدارة الأقسام' };

export default async function AdminCategoriesPage() {
  const repos = await getServerRepositories();
  const categories = await repos.categories.listAll(true);
  return <CategoriesManager initialCategories={categories} />;
}
