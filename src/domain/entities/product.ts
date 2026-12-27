import type {
  ProductCondition,
  ProductSpec,
  ProductTag,
  StockStatus,
} from '@/domain/types/catalog';

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  storagePath: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  subcategoryId: string | null;
  name: string;
  slug: string;
  brand: string | null;
  description: string | null;
  condition: ProductCondition;
  price: number;
  hasOffer: boolean;
  priceBefore: number | null;
  priceAfter: number | null;
  stockStatus: StockStatus;
  tags: ProductTag[];
  specs: ProductSpec[];
  isFeatured: boolean;
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  categoryId: string;
  subcategoryId: string | null;
  name: string;
  slug: string;
  brand?: string | null;
  description?: string | null;
  condition: ProductCondition;
  price: number;
  hasOffer: boolean;
  priceBefore: number | null;
  priceAfter: number | null;
  stockStatus: StockStatus;
  tags: ProductTag[];
  specs: ProductSpec[];
  isFeatured: boolean;
}
