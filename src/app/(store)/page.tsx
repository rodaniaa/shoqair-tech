import Link from 'next/link';
import { ArrowLeft, MessageCircle, Percent, Sparkles } from 'lucide-react';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getCategoryTreeUseCase } from '@/application/use-cases/categoryUseCases';
import { getSiteUrl } from '@/infrastructure/supabase/config';
import { buildGeneralWhatsAppUrl } from '@/domain/services/whatsapp';
import { HeroSlider } from '@/presentation/storefront/HeroSlider';
import { TrustBar } from '@/presentation/storefront/TrustBar';
import { CategoryShowcase } from '@/presentation/storefront/CategoryShowcase';
import { ProductCard } from '@/presentation/storefront/ProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const repos = await getServerRepositories();
  const [categories, allCategories, banners, offers, latest, settings] = await Promise.all([
    getCategoryTreeUseCase(repos.categories),
    repos.categories.listAll(),
    repos.banners.listAll(),
    repos.products.list({ offersOnly: true, sort: 'discount_desc', limit: 8 }),
    repos.products.list({ sort: 'newest', limit: 8 }),
    repos.settings.get(),
  ]);

  const catMap = new Map(allCategories.map((c) => [c.id, c]));
  const siteUrl = getSiteUrl();
  const whatsappUrl = buildGeneralWhatsAppUrl(settings.whatsappNumber, settings.storeName);

  return (
    <div className="space-y-14">
      <HeroSlider banners={banners} storeName={settings.storeName} />

      <TrustBar />

      <CategoryShowcase categories={categories} />

      {offers.length > 0 ? (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-metallic text-obsidian shadow-gold-glow">
                <Percent className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-silver">
                  أقوى <span className="gold-text">العروض</span>
                </h2>
                <p className="text-sm text-silver-muted">أسعار واضحة قبل وبعد العرض</p>
              </div>
            </div>
            <Link
              href="/offers"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-gold-light hover:underline"
            >
              عرض جميع العروض
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((product) => {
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
        </section>
      ) : null}

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neon/40 bg-neon/10 text-neon-cyan shadow-neon-glow">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-silver">أحدث المنتجات</h2>
            <p className="text-sm text-silver-muted">تصفح كل جديد في الموبايلات والكاسيتات والإكسسوارات</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {latest.map((product) => {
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
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-neon/30 bg-obsidian-card p-8 text-center sm:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,153,255,0.16),transparent_65%)]" />
        <div className="relative mx-auto max-w-2xl space-y-4">
          <h2 className="text-2xl font-extrabold text-silver sm:text-3xl">
            بتدور على موديل معين أو عايز تستفسر عن <span className="gold-text">طلب؟</span>
          </h2>
          <p className="text-sm text-silver-muted sm:text-base">
            ابعتلنا على واتساب وهنرد عليك فوراً بالتوفر وأفضل سعر في السوق.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#25D366] px-7 text-sm font-extrabold text-[#052e16] transition hover:brightness-110"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            تواصل معنا عبر واتساب الآن
          </a>
        </div>
      </section>
    </div>
  );
}
