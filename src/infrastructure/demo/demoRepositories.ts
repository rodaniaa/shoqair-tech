import type { BannerRepository } from '@/domain/repositories/bannerRepository';
import type { CategoryRepository } from '@/domain/repositories/categoryRepository';
import type { ProductRepository } from '@/domain/repositories/productRepository';
import type { SettingsRepository } from '@/domain/repositories/settingsRepository';
import type { ProductFilterParams } from '@/domain/types/catalog';
import { computeOfferSummary } from '@/domain/services/pricing';
import { DEMO_BANNERS, DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/infrastructure/demo/demoCatalog';
import { DEFAULT_STORE_SETTINGS } from '@/infrastructure/repositories/supabaseSettingsRepo';

const READ_ONLY_ERROR = 'يرجى ربط قاعدة بيانات Supabase في ملف .env.local لتفعيل التعديلات.';

export const demoCategoryRepo: CategoryRepository = {
  async listAll(includeInactive = false) {
    return includeInactive ? DEMO_CATEGORIES : DEMO_CATEGORIES.filter((c) => c.isActive);
  },
  async getBySlug(slug) {
    return DEMO_CATEGORIES.find((c) => c.slug === slug) ?? null;
  },
  async getById(id) {
    return DEMO_CATEGORIES.find((c) => c.id === id) ?? null;
  },
  async create() { throw new Error(READ_ONLY_ERROR); },
  async update() { throw new Error(READ_ONLY_ERROR); },
  async remove() { throw new Error(READ_ONLY_ERROR); },
  async countDependencies() { return { subcategories: 0, products: 0 }; },
};

export const demoProductRepo: ProductRepository = {
  async list(filters: ProductFilterParams = {}) {
    let items = [...DEMO_PRODUCTS];
    if (!filters.includeHidden) items = items.filter((p) => p.stockStatus !== 'hidden');
    if (filters.categoryId) items = items.filter((p) => p.categoryId === filters.categoryId);
    if (filters.subcategoryId) items = items.filter((p) => p.subcategoryId === filters.subcategoryId);
    if (filters.brand) items = items.filter((p) => p.brand?.toLowerCase() === filters.brand?.toLowerCase());
    if (filters.condition) items = items.filter((p) => p.condition === filters.condition);
    if (filters.offersOnly) items = items.filter((p) => p.hasOffer);
    if (typeof filters.minPrice === 'number') items = items.filter((p) => p.price >= filters.minPrice!);
    if (typeof filters.maxPrice === 'number') items = items.filter((p) => p.price <= filters.maxPrice!);
    if (filters.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand ?? '').toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q)
      );
    }
    if (filters.sort === 'price_asc') items.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price_desc') items.sort((a, b) => b.price - a.price);
    else if (filters.sort === 'discount_desc') {
      items.sort((a, b) => computeOfferSummary(b).discountPercent - computeOfferSummary(a).discountPercent);
    }
    return filters.limit ? items.slice(0, filters.limit) : items;
  },
  async getBySlug(slug) { return DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null; },
  async getById(id) { return DEMO_PRODUCTS.find((p) => p.id === id) ?? null; },
  async listBrands(categoryId) {
    const items = categoryId ? DEMO_PRODUCTS.filter((p) => p.categoryId === categoryId) : DEMO_PRODUCTS;
    return Array.from(new Set(items.map((p) => p.brand).filter((b): b is string => Boolean(b))));
  },
  async create() { throw new Error(READ_ONLY_ERROR); },
  async update() { throw new Error(READ_ONLY_ERROR); },
  async remove() { throw new Error(READ_ONLY_ERROR); },
  async addImage() { throw new Error(READ_ONLY_ERROR); },
  async removeImage() { throw new Error(READ_ONLY_ERROR); },
  async setPrimaryImage() { throw new Error(READ_ONLY_ERROR); },
};

export const demoBannerRepo: BannerRepository = {
  async listAll() { return DEMO_BANNERS; },
  async create() { throw new Error(READ_ONLY_ERROR); },
  async update() { throw new Error(READ_ONLY_ERROR); },
  async remove() { throw new Error(READ_ONLY_ERROR); },
};

export const demoSettingsRepo: SettingsRepository = {
  async get() { return DEFAULT_STORE_SETTINGS; },
  async update() { throw new Error(READ_ONLY_ERROR); },
};
