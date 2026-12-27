import type { ProductInput } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/productRepository';
import { resolveEffectivePrice } from '@/domain/services/pricing';

export function normalizeProductInput(input: ProductInput): ProductInput {
  const effectivePrice = resolveEffectivePrice(
    input.price,
    input.hasOffer,
    input.priceAfter
  );

  return {
    ...input,
    price: effectivePrice,
    priceBefore: input.hasOffer ? input.priceBefore : null,
    priceAfter: input.hasOffer ? input.priceAfter : null,
  };
}

export async function saveProductUseCase(
  repo: ProductRepository,
  input: ProductInput,
  id?: string
) {
  const normalized = normalizeProductInput(input);
  return id ? repo.update(id, normalized) : repo.create(normalized);
}

export async function getDashboardStatsUseCase(
  productRepo: ProductRepository,
  categoryCount: number
) {
  const products = await productRepo.list({ includeHidden: true });
  return {
    totalProducts: products.length,
    totalCategories: categoryCount,
    activeOffers: products.filter((p) => p.hasOffer && p.stockStatus !== 'hidden').length,
    outOfStock: products.filter((p) => p.stockStatus === 'out_of_stock').length,
  };
}
