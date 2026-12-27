'use client';

import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import { Percent } from 'lucide-react';
import type { ProductFormValues } from '@/application/schemas/productSchema';
import { computeOfferSummary, formatEgp } from '@/domain/services/pricing';
import { Input } from '@/presentation/ui/Input';
import { Badge } from '@/presentation/ui/Badge';

interface OfferPricingFieldsProps {
  register: UseFormRegister<ProductFormValues>;
  errors: FieldErrors<ProductFormValues>;
  hasOffer: boolean;
  priceBefore?: number | null;
  priceAfter?: number | null;
  price: number;
}

export function OfferPricingFields({
  register,
  errors,
  hasOffer,
  priceBefore,
  priceAfter,
  price,
}: OfferPricingFieldsProps) {
  const preview = computeOfferSummary({
    price: Number(price) || 0,
    hasOffer,
    priceBefore: priceBefore ? Number(priceBefore) : null,
    priceAfter: priceAfter ? Number(priceAfter) : null,
  });

  return (
    <div className="space-y-4 rounded-2xl border border-gold/30 bg-obsidian-elevated/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-gold-light">
          <Percent className="h-4 w-4" aria-hidden="true" />
          التسعير والعروض (قبل وبعد)
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-silver">
          <input
            type="checkbox"
            {...register('hasOffer')}
            className="h-4 w-4 accent-[#F5B301]"
          />
          يوجد عرض على المنتج
        </label>
      </div>

      {hasOffer ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="priceBefore"
              type="number"
              step="0.01"
              label="السعر قبل العرض (ج.م)"
              placeholder="مثال: 6500"
              error={errors.priceBefore?.message}
              {...register('priceBefore', { valueAsNumber: true })}
            />
            <Input
              id="priceAfter"
              type="number"
              step="0.01"
              label="السعر بعد العرض (ج.م)"
              placeholder="مثال: 5900"
              error={errors.priceAfter?.message}
              {...register('priceAfter', { valueAsNumber: true })}
            />
          </div>

          {preview.isValidOffer && preview.originalPrice !== null ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-gold-light">معاينة العرض:</span>
                <span className="font-extrabold text-white">{formatEgp(preview.currentPrice)}</span>
                <span className="text-silver-dim line-through">{formatEgp(preview.originalPrice)}</span>
              </div>
              <Badge variant="gold">
                خصم {preview.discountPercent}% (توفير {formatEgp(preview.savingsAmount)})
              </Badge>
            </div>
          ) : (
            <p className="text-xs text-silver-muted">
              أدخل السعر قبل العرض وبعده ليظهر تلقائياً في منطقة العروض والبحث والقسم الخاص بالمنتج.
            </p>
          )}
        </div>
      ) : (
        <Input
          id="price"
          type="number"
          step="0.01"
          label="سعر المنتج (ج.م)"
          placeholder="مثال: 4500"
          error={errors.price?.message}
          {...register('price', { valueAsNumber: true })}
        />
      )}
    </div>
  );
}
