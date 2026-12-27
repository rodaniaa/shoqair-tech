import type { SupabaseClient } from '@supabase/supabase-js';
import type { Product, ProductImage, ProductInput } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/productRepository';
import type { ProductFilterParams } from '@/domain/types/catalog';
import { computeOfferSummary } from '@/domain/services/pricing';
import {
  mapProduct,
  mapProductImage,
  type RawProduct,
  type RawProductImage,
} from '@/infrastructure/mappers/catalogMappers';

const SELECT_WITH_IMAGES = '*, product_images(*)';

export function createSupabaseProductRepo(client: SupabaseClient): ProductRepository {
  return {
    async list(filters: ProductFilterParams = {}): Promise<Product[]> {
      let query = client.from('products').select(SELECT_WITH_IMAGES);

      if (!filters.includeHidden) query = query.neq('stock_status', 'hidden');
      if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
      if (filters.subcategoryId) query = query.eq('subcategory_id', filters.subcategoryId);
      if (filters.brand) query = query.ilike('brand', filters.brand);
      if (filters.condition) query = query.eq('condition', filters.condition);
      if (filters.offersOnly) query = query.eq('has_offer', true);
      if (typeof filters.minPrice === 'number') query = query.gte('price', filters.minPrice);
      if (typeof filters.maxPrice === 'number') query = query.lte('price', filters.maxPrice);
      if (filters.query && filters.query.trim()) {
        const q = filters.query.trim().replace(/[,%()]/g, '');
        query = query.or(`name.ilike.%${q}%,brand.ilike.%${q}%,description.ilike.%${q}%`);
      }

      if (filters.sort === 'price_asc') query = query.order('price', { ascending: true });
      else if (filters.sort === 'price_desc') query = query.order('price', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      if (filters.limit) query = query.limit(filters.limit);

      const { data, error } = await query;
      if (error) throw new Error(error.message);

      const items = (data as RawProduct[]).map(mapProduct);
      if (filters.sort === 'discount_desc') {
        items.sort(
          (a, b) => computeOfferSummary(b).discountPercent - computeOfferSummary(a).discountPercent
        );
      }
      return items;
    },

    async getBySlug(slug: string): Promise<Product | null> {
      const { data, error } = await client
        .from('products')
        .select(SELECT_WITH_IMAGES)
        .eq('slug', slug)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? mapProduct(data as RawProduct) : null;
    },

    async getById(id: string): Promise<Product | null> {
      const { data, error } = await client
        .from('products')
        .select(SELECT_WITH_IMAGES)
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? mapProduct(data as RawProduct) : null;
    },

    async listBrands(categoryId?: string): Promise<string[]> {
      let query = client.from('products').select('brand').neq('stock_status', 'hidden');
      if (categoryId) query = query.eq('category_id', categoryId);
      const { data, error } = await query;
      if (error) return [];
      const set = new Set<string>();
      for (const row of data ?? []) {
        if (row.brand) set.add(String(row.brand));
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b, 'ar'));
    },

    async create(input: ProductInput): Promise<Product> {
      const { data, error } = await client
        .from('products')
        .insert({
          category_id: input.categoryId,
          subcategory_id: input.subcategoryId,
          name: input.name,
          slug: input.slug,
          brand: input.brand || null,
          description: input.description || null,
          condition: input.condition,
          price: input.price,
          has_offer: input.hasOffer,
          price_before: input.hasOffer ? input.priceBefore : null,
          price_after: input.hasOffer ? input.priceAfter : null,
          stock_status: input.stockStatus,
          tags: input.tags,
          specs: input.specs,
          is_featured: input.isFeatured,
        })
        .select(SELECT_WITH_IMAGES)
        .single();
      if (error) throw new Error(error.message);
      return mapProduct(data as RawProduct);
    },

    async update(id: string, input: Partial<ProductInput>): Promise<Product> {
      const payload: Record<string, unknown> = {};
      if (input.categoryId !== undefined) payload.category_id = input.categoryId;
      if (input.subcategoryId !== undefined) payload.subcategory_id = input.subcategoryId;
      if (input.name !== undefined) payload.name = input.name;
      if (input.slug !== undefined) payload.slug = input.slug;
      if (input.brand !== undefined) payload.brand = input.brand || null;
      if (input.description !== undefined) payload.description = input.description || null;
      if (input.condition !== undefined) payload.condition = input.condition;
      if (input.price !== undefined) payload.price = input.price;
      if (input.hasOffer !== undefined) payload.has_offer = input.hasOffer;
      if (input.priceBefore !== undefined) payload.price_before = input.priceBefore;
      if (input.priceAfter !== undefined) payload.price_after = input.priceAfter;
      if (input.stockStatus !== undefined) payload.stock_status = input.stockStatus;
      if (input.tags !== undefined) payload.tags = input.tags;
      if (input.specs !== undefined) payload.specs = input.specs;
      if (input.isFeatured !== undefined) payload.is_featured = input.isFeatured;

      const { data, error } = await client
        .from('products')
        .update(payload)
        .eq('id', id)
        .select(SELECT_WITH_IMAGES)
        .single();
      if (error) throw new Error(error.message);
      return mapProduct(data as RawProduct);
    },

    async remove(id: string): Promise<void> {
      const { error } = await client.from('products').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },

    async addImage(productId: string, payload: Omit<ProductImage, 'id' | 'productId'>) {
      const { data, error } = await client
        .from('product_images')
        .insert({
          product_id: productId,
          image_url: payload.imageUrl,
          storage_path: payload.storagePath,
          is_primary: payload.isPrimary,
          sort_order: payload.sortOrder,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapProductImage(data as RawProductImage);
    },

    async removeImage(imageId: string): Promise<void> {
      const { error } = await client.from('product_images').delete().eq('id', imageId);
      if (error) throw new Error(error.message);
    },

    async setPrimaryImage(productId: string, imageId: string): Promise<void> {
      await client.from('product_images').update({ is_primary: false }).eq('product_id', productId);
      const { error } = await client
        .from('product_images')
        .update({ is_primary: true })
        .eq('id', imageId);
      if (error) throw new Error(error.message);
    },
  };
}
