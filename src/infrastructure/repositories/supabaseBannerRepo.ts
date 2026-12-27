import type { SupabaseClient } from '@supabase/supabase-js';
import type { Banner, BannerInput } from '@/domain/entities/banner';
import type { BannerRepository } from '@/domain/repositories/bannerRepository';
import { mapBanner, type RawBanner } from '@/infrastructure/mappers/catalogMappers';

export function createSupabaseBannerRepo(client: SupabaseClient): BannerRepository {
  return {
    async listAll(includeInactive = false): Promise<Banner[]> {
      let query = client.from('banners').select('*').order('sort_order', { ascending: true });
      if (!includeInactive) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data as RawBanner[]).map(mapBanner);
    },

    async create(input: BannerInput): Promise<Banner> {
      const { data, error } = await client
        .from('banners')
        .insert({
          title: input.title,
          subtitle: input.subtitle ?? null,
          image_url: input.imageUrl,
          cta_label: input.ctaLabel ?? null,
          cta_href: input.ctaHref ?? null,
          sort_order: input.sortOrder ?? 0,
          is_active: input.isActive ?? true,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapBanner(data as RawBanner);
    },

    async update(id: string, input: Partial<BannerInput>): Promise<Banner> {
      const payload: Record<string, unknown> = {};
      if (input.title !== undefined) payload.title = input.title;
      if (input.subtitle !== undefined) payload.subtitle = input.subtitle || null;
      if (input.imageUrl !== undefined) payload.image_url = input.imageUrl;
      if (input.ctaLabel !== undefined) payload.cta_label = input.ctaLabel || null;
      if (input.ctaHref !== undefined) payload.cta_href = input.ctaHref || null;
      if (input.sortOrder !== undefined) payload.sort_order = input.sortOrder;
      if (input.isActive !== undefined) payload.is_active = input.isActive;

      const { data, error } = await client
        .from('banners')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapBanner(data as RawBanner);
    },

    async remove(id: string): Promise<void> {
      const { error } = await client.from('banners').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
  };
}
