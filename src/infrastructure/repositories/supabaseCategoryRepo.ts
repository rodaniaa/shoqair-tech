import type { SupabaseClient } from '@supabase/supabase-js';
import type { Category, CategoryInput } from '@/domain/entities/category';
import type { CategoryRepository } from '@/domain/repositories/categoryRepository';
import { mapCategory, type RawCategory } from '@/infrastructure/mappers/catalogMappers';

export function createSupabaseCategoryRepo(client: SupabaseClient): CategoryRepository {
  return {
    async listAll(includeInactive = false): Promise<Category[]> {
      let query = client.from('categories').select('*').order('sort_order', { ascending: true });
      if (!includeInactive) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data as RawCategory[]).map(mapCategory);
    },

    async getBySlug(slug: string): Promise<Category | null> {
      const { data, error } = await client
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? mapCategory(data as RawCategory) : null;
    },

    async getById(id: string): Promise<Category | null> {
      const { data, error } = await client
        .from('categories')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? mapCategory(data as RawCategory) : null;
    },

    async create(input: CategoryInput): Promise<Category> {
      const { data, error } = await client
        .from('categories')
        .insert({
          parent_id: input.parentId,
          name: input.name,
          slug: input.slug,
          description: input.description ?? null,
          image_url: input.imageUrl || null,
          icon_name: input.iconName ?? null,
          sort_order: input.sortOrder ?? 0,
          is_active: input.isActive ?? true,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapCategory(data as RawCategory);
    },

    async update(id: string, input: Partial<CategoryInput>): Promise<Category> {
      const payload: Record<string, unknown> = {};
      if (input.parentId !== undefined) payload.parent_id = input.parentId;
      if (input.name !== undefined) payload.name = input.name;
      if (input.slug !== undefined) payload.slug = input.slug;
      if (input.description !== undefined) payload.description = input.description || null;
      if (input.imageUrl !== undefined) payload.image_url = input.imageUrl || null;
      if (input.iconName !== undefined) payload.icon_name = input.iconName || null;
      if (input.sortOrder !== undefined) payload.sort_order = input.sortOrder;
      if (input.isActive !== undefined) payload.is_active = input.isActive;

      const { data, error } = await client
        .from('categories')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapCategory(data as RawCategory);
    },

    async remove(id: string): Promise<void> {
      const { error } = await client.from('categories').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },

    async countDependencies(id: string) {
      const [subsRes, prodMainRes, prodSubRes] = await Promise.all([
        client.from('categories').select('id', { count: 'exact', head: true }).eq('parent_id', id),
        client.from('products').select('id', { count: 'exact', head: true }).eq('category_id', id),
        client
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('subcategory_id', id),
      ]);
      return {
        subcategories: subsRes.count ?? 0,
        products: (prodMainRes.count ?? 0) + (prodSubRes.count ?? 0),
      };
    },
  };
}
