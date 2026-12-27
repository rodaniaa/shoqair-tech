import type { Product } from '@/domain/entities/product';

export interface OfferSummary {
  isValidOffer: boolean;
  currentPrice: number;
  originalPrice: number | null;
  savingsAmount: number;
  discountPercent: number;
}

export function computeOfferSummary(
  product: Pick<Product, 'price' | 'hasOffer' | 'priceBefore' | 'priceAfter'>
): OfferSummary {
  const valid =
    product.hasOffer &&
    typeof product.priceBefore === 'number' &&
    typeof product.priceAfter === 'number' &&
    product.priceBefore > 0 &&
    product.priceAfter > 0 &&
    product.priceAfter < product.priceBefore;

  if (!valid) {
    return {
      isValidOffer: false,
      currentPrice: product.price,
      originalPrice: null,
      savingsAmount: 0,
      discountPercent: 0,
    };
  }

  const savingsAmount = product.priceBefore! - product.priceAfter!;
  const discountPercent = Math.round((savingsAmount / product.priceBefore!) * 100);

  return {
    isValidOffer: true,
    currentPrice: product.priceAfter!,
    originalPrice: product.priceBefore!,
    savingsAmount,
    discountPercent,
  };
}

export function formatEgp(amount: number): string {
  const formatted = new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ج.م`;
}

export function resolveEffectivePrice(
  price: number,
  hasOffer: boolean,
  priceAfter: number | null
): number {
  if (hasOffer && typeof priceAfter === 'number' && priceAfter > 0) {
    return priceAfter;
  }
  return price;
}
