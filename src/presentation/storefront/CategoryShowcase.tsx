import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import type { CategoryTree } from '@/domain/entities/category';
import { CategoryIcon } from '@/presentation/lib/categoryIcon';

export function CategoryShowcase({ categories }: { categories: CategoryTree[] }) {
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-silver">
            تصفح حسب <span className="gold-text">القسم</span>
          </h2>
          <p className="mt-1 text-sm text-silver-muted">أقسام رئيسية وفرعية مرتبة لسهولة الوصول</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="neon-ring-hover flex flex-col justify-between rounded-2xl border border-obsidian-border bg-obsidian-card p-5"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {cat.imageUrl ? (
                  <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-gold/30">
                    <Image src={cat.imageUrl} alt={cat.name} fill sizes="56px" className="object-cover" />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-neon/40 bg-neon/10 text-neon-cyan shadow-neon-glow">
                    <CategoryIcon name={cat.iconName} className="h-7 w-7" />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-extrabold text-silver">{cat.name}</h3>
                  {cat.description ? (
                    <p className="line-clamp-1 text-xs text-silver-muted">{cat.description}</p>
                  ) : null}
                </div>
              </div>

              {cat.subcategories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/categories/${encodeURIComponent(cat.slug)}?sub=${encodeURIComponent(sub.slug)}`}
                      className="rounded-lg border border-white/10 bg-obsidian-elevated px-2.5 py-1 text-xs font-medium text-silver-muted transition hover:border-gold/50 hover:text-gold-light"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <Link
              href={`/categories/${encodeURIComponent(cat.slug)}`}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-gold-light transition hover:gap-2.5"
            >
              عرض كل منتجات {cat.name}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
