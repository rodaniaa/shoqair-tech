import type { Category, CategoryInput } from '@/domain/entities/category';

export interface CategoryRepository {
  listAll(includeInactive?: boolean): Promise<Category[]>;
  getBySlug(slug: string): Promise<Category | null>;
  getById(id: string): Promise<Category | null>;
  create(input: CategoryInput): Promise<Category>;
  update(id: string, input: Partial<CategoryInput>): Promise<Category>;
  remove(id: string): Promise<void>;
  countDependencies(id: string): Promise<{ subcategories: number; products: number }>;
}
