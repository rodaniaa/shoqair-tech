import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { ProductsManager } from '@/presentation/admin/ProductsManager';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إدارة المنتجات والعروض' };

export default async function AdminProductsPage() {
  const repos = await getServerRepositories();
  const [products, categories] = await Promise.all([
    repos.products.list({ includeHidden: true }),
    repos.categories.listAll(true),
  ]);
  return <ProductsManager initialProducts={products} categories={categories} />;
}
