import { Suspense } from 'react';
import { Percent } from 'lucide-react';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getSiteUrl } from '@/infrastructure/supabase/config';
import type { ProductCondition, ProductSortOption } from '@/domain/types/catalog';
import { FiltersBar } from '@/presentation/storefront/FiltersBar';
import { ProductCard } from '@/presentation/storefront/ProductCard';
import { EmptyState } from '@/presentation/ui/EmptyState';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'أقوى العروض والخصومات' };

interface OffersPageProps {
  searchParams: Promise<{ brand?: string; condition?: string; sort?: string }>;
}

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const sp = await searchParams;
  const repos = await getServerRepositories();

  const [products, allCategories, brands, settings] = await Promise.all([
    repos.products.list({
      offersOnly: true,
      brand: sp.brand || undefined,
      condition: (sp.condition as ProductCondition) || undefined,
      sort: (sp.sort as ProductSortOption) || 'discount_desc',
    }),
    repos.categories.listAll(),
    repos.products.listBrands(),
    repos.settings.get(),
  ]);

  const catMap = new Map(allCategories.map((c) => [c.id, c]));
  const siteUrl = getSiteUrl();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-metallic text-obsidian shadow-gold-glow">
          <Percent className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-silver">
            جميع <span className="gold-text">العروض</span>
          </h1>
          <p className="text-sm text-silver-muted">مقارنة واضحة بين السعر قبل العرض وبعده ({products.length} عرض)</p>
        </div>
      </div>

      <Suspense>
        <FiltersBar brands={brands} showOffersToggle={false} />
      </Suspense>

      {products.length === 0 ? (
        <EmptyState title="لا توجد عروض مطابقة حالياً" description="جرّب تغيير خيارات التصفية أو تصفح الأقسام الرئيسية." />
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
