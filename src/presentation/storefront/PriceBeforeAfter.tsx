import type { Product } from '@/domain/entities/product';
import { computeOfferSummary, formatEgp } from '@/domain/services/pricing';
import { Badge } from '@/presentation/ui/Badge';

interface PriceBeforeAfterProps {
  product: Pick<Product, 'price' | 'hasOffer' | 'priceBefore' | 'priceAfter'>;
  size?: 'card' | 'detail';
}

export function PriceBeforeAfter({ product, size = 'card' }: PriceBeforeAfterProps) {
  const offer = computeOfferSummary(product);

  if (!offer.isValidOffer || offer.originalPrice === null) {
    return (
      <div className="flex items-baseline gap-2">
        <span
          className={
            size === 'detail'
              ? 'gold-text text-3xl font-extrabold'
              : 'gold-text text-lg font-extrabold'
          }
        >
          {formatEgp(offer.currentPrice)}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          className={
            size === 'detail'
              ? 'gold-text text-3xl font-extrabold'
              : 'gold-text text-lg font-extrabold'
          }
        >
          {formatEgp(offer.currentPrice)}
        </span>
        <span
          className={
            size === 'detail'
              ? 'text-base text-silver-dim line-through decoration-red-400/80'
              : 'text-xs text-silver-dim line-through decoration-red-400/80'
          }
        >
          قبل: {formatEgp(offer.originalPrice)}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="gold">خصم {offer.discountPercent}%</Badge>
        {size === 'detail' ? (
          <Badge variant="neon">وفّر {formatEgp(offer.savingsAmount)}</Badge>
        ) : null}
      </div>
    </div>
  );
}
