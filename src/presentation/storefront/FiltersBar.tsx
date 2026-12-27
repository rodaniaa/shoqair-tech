'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';

interface FiltersBarProps {
  brands: string[];
  showOffersToggle?: boolean;
}

export function FiltersBar({ brands, showOffersToggle = true }: FiltersBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="glass-surface flex flex-wrap items-center gap-3 rounded-2xl p-3.5">
      <div className="flex items-center gap-1.5 text-sm font-bold text-gold-light">
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        تصفية وترتيب:
      </div>

      {brands.length > 0 ? (
        <select
          value={searchParams.get('brand') ?? ''}
          onChange={(e) => updateParam('brand', e.target.value)}
          aria-label="الماركة"
          className="h-9 rounded-xl border border-obsidian-border bg-obsidian-elevated px-3 text-xs text-silver focus:border-neon focus:outline-none"
        >
          <option value="">كل الماركات</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      ) : null}

      <select
        value={searchParams.get('condition') ?? ''}
        onChange={(e) => updateParam('condition', e.target.value)}
        aria-label="الحالة"
        className="h-9 rounded-xl border border-obsidian-border bg-obsidian-elevated px-3 text-xs text-silver focus:border-neon focus:outline-none"
      >
        <option value="">كل الحالات</option>
        <option value="new">جديد</option>
        <option value="used">مستعمل</option>
        <option value="refurbished">فرز ممتاز</option>
      </select>

      <select
        value={searchParams.get('sort') ?? 'newest'}
        onChange={(e) => updateParam('sort', e.target.value)}
        aria-label="الترتيب"
        className="h-9 rounded-xl border border-obsidian-border bg-obsidian-elevated px-3 text-xs text-silver focus:border-neon focus:outline-none"
      >
        <option value="newest">الأحدث</option>
        <option value="price_asc">السعر: من الأقل للأعلى</option>
        <option value="price_desc">السعر: من الأعلى للأقل</option>
        <option value="discount_desc">أعلى نسبة خصم</option>
      </select>

      {showOffersToggle ? (
        <label className="mr-auto flex cursor-pointer items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold-light">
          <input
            type="checkbox"
            checked={searchParams.get('offers') === '1'}
            onChange={(e) => updateParam('offers', e.target.checked ? '1' : '')}
            className="h-4 w-4 accent-[#F5B301]"
          />
          العروض فقط
        </label>
      ) : null}
    </div>
  );
}
