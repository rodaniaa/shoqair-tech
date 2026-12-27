import type { Category, CategoryTree } from '@/domain/entities/category';

export function buildCategoryTree(categories: Category[]): CategoryTree[] {
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const childrenMap = new Map<string, Category[]>();

  for (const cat of sorted) {
    if (!cat.parentId) continue;
    const list = childrenMap.get(cat.parentId) ?? [];
    list.push(cat);
    childrenMap.set(cat.parentId, list);
  }

  return sorted
    .filter((cat) => cat.parentId === null)
    .map((parent) => ({
      ...parent,
      subcategories: childrenMap.get(parent.id) ?? [],
    }));
}
