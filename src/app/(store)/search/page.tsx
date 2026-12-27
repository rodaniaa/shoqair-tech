import { Suspense } from 'react';
import { Search } from 'lucide-react';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getSiteUrl } from '@/infrastructure/supabase/config';
import type { ProductCondition, ProductSortOption } from '@/domain/types/catalog';
import { SearchInputForm } from '@/presentation/layout/SearchInputForm';
import { FiltersBar } from '@/presentation/storefront/FiltersBar';
import { ProductCard } from '@/presentation/storefront/ProductCard';
import { EmptyState } from '@/presentation/ui/EmptyState';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'البحث في المنتجات' };

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    brand?: string;
    condition?: string;
    sort?: string;
    offers?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const query = sp.q?.trim() ?? '';
  const repos = await getServerRepositories();

  const [products, allCategories, brands, settings] = await Promise.all([
    repos.products.list({
      query,
      brand: sp.brand || undefined,
      condition: (sp.condition as ProductCondition) || undefined,
      offersOnly: sp.offers === '1',
      sort: (sp.sort as ProductSortOption) || 'newest',
    }),
    repos.categories.listAll(),
    repos.products.listBrands(),
    repos.settings.get(),
  ]);

  const catMap = new Map(allCategories.map((c) => [c.id, c]));
  const siteUrl = getSiteUrl();

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neon/40 bg-neon/10 text-neon-cyan">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-silver">
              {query ? `نتائج البحث عن "${query}"` : 'تصفح وابحث في كل المنتجات'}
            </h1>
            <p className="text-sm text-silver-muted">تم العثور على {products.length} منتج</p>
          </div>
        </div>
        <SearchInputForm initialQuery={query} className="max-w-xl" />
      </div>

      <Suspense>
        <FiltersBar brands={brands} />
      </Suspense>

      {products.length === 0 ? (
        <EmptyState
          title="لم نجد منتجات مطابقة لبحثك"
          description="جرّب كلمة بحث أقصر أو أزل بعض الفلاتر."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const cat = catMap.get(product.categoryId);
            const sub = product.subcategoryId ? catMap.get(product.subcategoryId) : undefined;
            return (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsappNumber}
                categoryName={cat?.name}
                categoryIcon={cat?.iconName}
                subcategoryName={sub?.name}
                siteUrl={siteUrl}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
