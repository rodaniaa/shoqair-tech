import type { CategoryInput } from '@/domain/entities/category';
import type { CategoryRepository } from '@/domain/repositories/categoryRepository';
import { buildCategoryTree } from '@/domain/services/categoryTree';

export async function getCategoryTreeUseCase(
  repo: CategoryRepository,
  includeInactive = false
) {
  const all = await repo.listAll(includeInactive);
  return buildCategoryTree(all);
}

export async function deleteCategorySafeUseCase(
  repo: CategoryRepository,
  categoryId: string
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const deps = await repo.countDependencies(categoryId);
  if (deps.subcategories > 0) {
    return {
      ok: false,
      reason: `لا يمكن حذف هذا القسم لأنه يحتوي على ${deps.subcategories} قسم فرعي. احذف أو انقل الأقسام الفرعية أولاً.`,
    };
  }
  if (deps.products > 0) {
    return {
      ok: false,
      reason: `لا يمكن حذف هذا القسم لأنه مرتبط بـ ${deps.products} منتج. انقل المنتجات لقسم آخر أولاً.`,
    };
  }
  await repo.remove(categoryId);
  return { ok: true };
}

export async function saveCategoryUseCase(
  repo: CategoryRepository,
  input: CategoryInput,
  id?: string
) {
  return id ? repo.update(id, input) : repo.create(input);
}
