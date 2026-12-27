import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getCategoryTreeUseCase } from '@/application/use-cases/categoryUseCases';
import { getSiteUrl } from '@/infrastructure/supabase/config';
import type { ProductCondition, ProductSortOption } from '@/domain/types/catalog';
import { CategoryIcon } from '@/presentation/lib/categoryIcon';
import { FiltersBar } from '@/presentation/storefront/FiltersBar';
import { ProductCard } from '@/presentation/storefront/ProductCard';
import { EmptyState } from '@/presentation/ui/EmptyState';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    sub?: string;
    brand?: string;
    condition?: string;
    sort?: string;
    offers?: string;
  }>;
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const sp = await searchParams;
  const repos = await getServerRepositories();

  const [tree, settings] = await Promise.all([
    getCategoryTreeUseCase(repos.categories),
    repos.settings.get(),
  ]);

  const category = tree.find((c) => c.slug === decodedSlug);
  if (!category) notFound();

  const activeSub = sp.sub
    ? category.subcategories.find((s) => s.slug === decodeURIComponent(sp.sub!))
    : undefined;

  const [products, brands] = await Promise.all([
    repos.products.list({
      categoryId: category.id,
      subcategoryId: activeSub?.id,
      brand: sp.brand || undefined,
      condition: (sp.condition as ProductCondition) || undefined,
      offersOnly: sp.offers === '1',
      sort: (sp.sort as ProductSortOption) || 'newest',
    }),
    repos.products.listBrands(category.id),
  ]);

  const subMap = new Map(category.subcategories.map((s) => [s.id, s.name]));
  const siteUrl = getSiteUrl();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-neon/40 bg-neon/10 text-neon-cyan shadow-neon-glow">
          <CategoryIcon name={category.iconName} className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-silver">{category.name}</h1>
          <p className="text-sm text-silver-muted">
            {category.description ?? `تصفح كل منتجات ${category.name} (${products.length} منتج)`}
          </p>
        </div>
      </div>

      {category.subcategories.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/categories/${encodeURIComponent(category.slug)}`}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
              !activeSub
                ? 'border-gold bg-gold-metallic text-obsidian'
                : 'border-obsidian-border bg-obsidian-card text-silver-muted hover:border-neon/50 hover:text-white'
            }`}
          >
            الكل
          </Link>
          {category.subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/categories/${encodeURIComponent(category.slug)}?sub=${encodeURIComponent(sub.slug)}`}
              className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                activeSub?.id === sub.id
                  ? 'border-gold bg-gold-metallic text-obsidian'
                  : 'border-obsidian-border bg-obsidian-card text-silver-muted hover:border-neon/50 hover:text-white'
              }`}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      ) : null}

      <Suspense>
        <FiltersBar brands={brands} />
      </Suspense>

      {products.length === 0 ? (
        <EmptyState title="لا توجد منتجات في هذا القسم حالياً" description="جرّب اختيار قسم فرعي آخر أو إزالة الفلاتر." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={settings.whatsappNumber}
              categoryName={category.name}
              categoryIcon={category.iconName}
              subcategoryName={product.subcategoryId ? subMap.get(product.subcategoryId) : undefined}
              siteUrl={siteUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
