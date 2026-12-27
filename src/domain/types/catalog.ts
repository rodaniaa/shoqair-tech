export type StockStatus = 'in_stock' | 'out_of_stock' | 'hidden';

export type ProductCondition = 'new' | 'used' | 'refurbished';

export type ProductTag = 'new_arrival' | 'best_seller' | 'guaranteed';

export interface ProductSpec {
  label: string;
  value: string;
}

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc' | 'discount_desc';

export interface ProductFilterParams {
  query?: string;
  categoryId?: string;
  subcategoryId?: string;
  brand?: string;
  condition?: ProductCondition;
  minPrice?: number;
  maxPrice?: number;
  offersOnly?: boolean;
  includeHidden?: boolean;
  sort?: ProductSortOption;
  limit?: number;
}

export const CONDITION_LABELS: Record<ProductCondition, string> = {
  new: 'جديد',
  used: 'مستعمل',
  refurbished: 'فرز ممتاز',
};

export const STOCK_LABELS: Record<StockStatus, string> = {
  in_stock: 'متوفر',
  out_of_stock: 'نفذت الكمية',
  hidden: 'مخفي',
};

export const TAG_LABELS: Record<ProductTag, string> = {
  new_arrival: 'وصل حديثاً',
  best_seller: 'الأكثر مبيعاً',
  guaranteed: 'جودة مضمونة',
};
