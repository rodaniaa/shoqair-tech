import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, MessageCircle, ShieldCheck } from 'lucide-react';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getSiteUrl } from '@/infrastructure/supabase/config';
import { buildProductWhatsAppUrl } from '@/domain/services/whatsapp';
import { CONDITION_LABELS, STOCK_LABELS, TAG_LABELS } from '@/domain/types/catalog';
import { Badge } from '@/presentation/ui/Badge';
import { PriceBeforeAfter } from '@/presentation/storefront/PriceBeforeAfter';
import { ProductGallery } from '@/presentation/storefront/ProductGallery';
import { ProductCard } from '@/presentation/storefront/ProductCard';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const repos = await getServerRepositories();

  const [product, allCategories, settings] = await Promise.all([
    repos.products.getBySlug(decodedSlug),
    repos.categories.listAll(),
    repos.settings.get(),
  ]);

  if (!product || product.stockStatus === 'hidden') notFound();

  const catMap = new Map(allCategories.map((c) => [c.id, c]));
  const category = catMap.get(product.categoryId);
  const subcategory = product.subcategoryId ? catMap.get(product.subcategoryId) : undefined;
  const related = (await repos.products.list({ categoryId: product.categoryId, limit: 5 }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/products/${encodeURIComponent(product.slug)}`;
  const waUrl = buildProductWhatsAppUrl({
    phone: settings.whatsappNumber,
    product,
    categoryName: category?.name,
    subcategoryName: subcategory?.name,
    productUrl,
  });

  return (
    <div className="space-y-14">
      <nav aria-label="مسار التصفح" className="flex flex-wrap items-center gap-1.5 text-xs text-silver-muted">
        <Link href="/" className="hover:text-neon-cyan">الرئيسية</Link>
        {category ? (
          <>
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href={`/categories/${encodeURIComponent(category.slug)}`} className="hover:text-neon-cyan">
              {category.name}
            </Link>
          </>
        ) : null}
        {subcategory && category ? (
          <>
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              href={`/categories/${encodeURIComponent(category.slug)}?sub=${encodeURIComponent(subcategory.slug)}`}
              className="hover:text-neon-cyan"
            >
              {subcategory.name}
            </Link>
          </>
        ) : null}
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="text-silver">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery
            images={product.images}
            productName={product.name}
            fallbackIcon={category?.iconName}
          />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand ? <Badge variant="neon">{product.brand}</Badge> : null}
              <Badge variant="neutral">{CONDITION_LABELS[product.condition]}</Badge>
              <Badge variant={product.stockStatus === 'in_stock' ? 'success' : 'danger'}>
                {STOCK_LABELS[product.stockStatus]}
              </Badge>
              {product.tags.map((tag) => (
                <Badge key={tag} variant="gold">{TAG_LABELS[tag]}</Badge>
              ))}
            </div>
            <h1 className="text-2xl font-extrabold text-silver sm:text-3xl">{product.name}</h1>
          </div>

          <div className="glass-surface rounded-2xl p-5">
            <PriceBeforeAfter product={product} size="detail" />
          </div>

          {product.description ? (
            <div className="space-y-2">
              <h2 className="text-base font-bold text-gold-light">وصف المنتج</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-silver-muted">
                {product.description}
              </p>
            </div>
          ) : null}

          <div className="space-y-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 text-base font-extrabold text-[#052e16] shadow-[0_8px_28px_rgba(37,211,102,0.35)] transition hover:brightness-110"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              استفسر واطلب عبر واتساب
            </a>
            <div className="flex items-center justify-center gap-2 text-xs text-silver-muted">
              <ShieldCheck className="h-4 w-4 text-neon-cyan" aria-hidden="true" />
              يتم إرسال تفاصيل المنتج والسعر تلقائياً في رسالة واتساب جاهزة
            </div>
          </div>

          {product.specs.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card">
              <h2 className="border-b border-obsidian-border bg-obsidian-elevated px-4 py-3 text-sm font-bold text-gold-light">
                المواصفات الفنية
              </h2>
              <dl className="divide-y divide-obsidian-border">
                {product.specs.map((spec, idx) => (
                  <div key={`${spec.label}-${idx}`} className="grid grid-cols-3 gap-3 px-4 py-3 text-sm">
                    <dt className="font-semibold text-silver-muted">{spec.label}</dt>
                    <dd className="col-span-2 text-silver">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      {related.length > 0 ? (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-silver">منتجات مشابهة</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappNumber={settings.whatsappNumber}
                categoryName={category?.name}
                categoryIcon={category?.iconName}
                subcategoryName={item.subcategoryId ? catMap.get(item.subcategoryId)?.name : undefined}
                siteUrl={siteUrl}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
