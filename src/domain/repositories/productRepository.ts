import type { Product, ProductImage, ProductInput } from '@/domain/entities/product';
import type { ProductFilterParams } from '@/domain/types/catalog';

export interface ProductRepository {
  list(filters?: ProductFilterParams): Promise<Product[]>;
  getBySlug(slug: string): Promise<Product | null>;
  getById(id: string): Promise<Product | null>;
  listBrands(categoryId?: string): Promise<string[]>;
  create(input: ProductInput): Promise<Product>;
  update(id: string, input: Partial<ProductInput>): Promise<Product>;
  remove(id: string): Promise<void>;
  addImage(
    productId: string,
    payload: Omit<ProductImage, 'id' | 'productId'>
  ): Promise<ProductImage>;
  removeImage(imageId: string): Promise<void>;
  setPrimaryImage(productId: string, imageId: string): Promise<void>;
}
