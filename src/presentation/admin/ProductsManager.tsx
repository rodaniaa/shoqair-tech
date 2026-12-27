'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Edit2, Percent, Plus, Search, Trash2 } from 'lucide-react';
import type { Category } from '@/domain/entities/category';
import type { Product } from '@/domain/entities/product';
import { computeOfferSummary, formatEgp } from '@/domain/services/pricing';
import { STOCK_LABELS } from '@/domain/types/catalog';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { createSupabaseProductRepo } from '@/infrastructure/repositories/supabaseProductRepo';
import { deleteCatalogImage } from '@/infrastructure/storage/supabaseStorageUploader';
import { Badge } from '@/presentation/ui/Badge';
import { Button } from '@/presentation/ui/Button';
import { ProductFormModal } from '@/presentation/admin/ProductFormModal';

interface ProductsManagerProps {
  initialProducts: Product[];
  categories: Category[];
}

export function ProductsManager({ initialProducts, categories }: ProductsManagerProps) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [offersOnly, setOffersOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const mainCategories = categories.filter((c) => c.parentId === null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categoryId !== categoryFilter) return false;
      if (offersOnly && !p.hasOffer) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.brand ?? '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, offersOnly]);

  async function refresh() {
    const repo = createSupabaseProductRepo(createSupabaseBrowserClient());
    setProducts(await repo.list({ includeHidden: true }));
    router.refresh();
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`هل أنت متأكد من حذف المنتج "${product.name}"؟`)) return;
    const repo = createSupabaseProductRepo(createSupabaseBrowserClient());
    for (const img of product.images) {
      await deleteCatalogImage(img.storagePath);
    }
    await repo.remove(product.id);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-silver">المنتجات والعروض</h1>
          <p className="text-sm text-silver-muted">أضف المنتج، اختر القسم والصورة والسعر قبل وبعد العرض</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          إضافة منتج جديد
        </Button>
      </div>

      <div className="glass-surface flex flex-wrap items-center gap-3 rounded-2xl p-3.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute right-3 top-2.5 h-4 w-4 text-silver-dim" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو الماركة..."
            className="h-9 w-full rounded-xl border border-obsidian-border bg-obsidian-elevated pl-3 pr-9 text-xs text-silver focus:border-neon focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-9 rounded-xl border border-obsidian-border bg-obsidian-elevated px-3 text-xs text-silver"
        >
          <option value="">كل الأقسام</option>
          {mainCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold-light">
          <input type="checkbox" checked={offersOnly} onChange={(e) => setOffersOnly(e.target.checked)} className="h-4 w-4 accent-[#F5B301]" />
          <Percent className="h-3.5 w-3.5" /> العروض فقط
        </label>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-obsidian-border bg-obsidian-card">
        <table className="w-full min-w-[720px] text-right text-sm">
          <thead className="border-b border-obsidian-border bg-obsidian-elevated text-xs text-silver-muted">
            <tr>
              <th className="px-4 py-3">المنتج</th>
              <th className="px-4 py-3">القسم</th>
              <th className="px-4 py-3">السعر / العرض</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3 text-center">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-obsidian-border">
            {filtered.map((product) => {
              const offer = computeOfferSummary(product);
              return (
                <tr key={product.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-obsidian-border bg-obsidian-elevated">
                        {product.images[0]?.imageUrl ? (
                          <Image src={product.images[0].imageUrl} alt="" fill sizes="48px" className="object-cover" />
                        ) : null}
                      </div>
                      <div>
                        <p className="font-bold text-silver">{product.name}</p>
                        {product.brand ? <p className="text-xs text-neon-cyan">{product.brand}</p> : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-silver-muted">
                    {catMap.get(product.categoryId) ?? '-'}
                    {product.subcategoryId ? ` / ${catMap.get(product.subcategoryId) ?? ''}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    {offer.isValidOffer && offer.originalPrice !== null ? (
                      <div className="space-y-0.5">
                        <p className="font-bold text-gold-light">{formatEgp(offer.currentPrice)}</p>
                        <p className="text-xs text-silver-dim line-through">{formatEgp(offer.originalPrice)}</p>
                      </div>
                    ) : (
                      <p className="font-bold text-silver">{formatEgp(offer.currentPrice)}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        product.stockStatus === 'in_stock'
                          ? 'success'
                          : product.stockStatus === 'out_of_stock'
                            ? 'danger'
                            : 'neutral'
                      }
                    >
                      {STOCK_LABELS[product.stockStatus]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => { setEditing(product); setModalOpen(true); }}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDelete(product)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-silver-muted">لا توجد منتجات مطابقة.</p>
        ) : null}
      </div>

      <ProductFormModal
        open={modalOpen}
        editing={editing}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={refresh}
      />
    </div>
  );
}
