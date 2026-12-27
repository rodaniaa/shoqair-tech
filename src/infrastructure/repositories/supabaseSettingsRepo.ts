import type { SupabaseClient } from '@supabase/supabase-js';
import type { StoreSettings, StoreSettingsInput } from '@/domain/entities/storeSettings';
import type { SettingsRepository } from '@/domain/repositories/settingsRepository';
import { mapSettings, type RawSettings } from '@/infrastructure/mappers/catalogMappers';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  storeName: 'شقوير تيك',
  tagline: 'كل جديد في عالم التكنولوجيا',
  whatsappNumber: '201000000000',
  phoneNumber: '01000000000',
  address: 'مصر — يمكنك تعديل العنوان من لوحة التحكم',
  workingHours: 'يومياً من 12 ظهراً حتى 11 مساءً',
  facebookUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  mapUrl: null,
};

export function createSupabaseSettingsRepo(client: SupabaseClient): SettingsRepository {
  return {
    async get(): Promise<StoreSettings> {
      const { data, error } = await client
        .from('store_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      if (error || !data) return DEFAULT_STORE_SETTINGS;
      return mapSettings(data as RawSettings);
    },

    async update(input: StoreSettingsInput): Promise<StoreSettings> {
      const { data, error } = await client
        .from('store_settings')
        .upsert({
          id: 1,
          store_name: input.storeName,
          tagline: input.tagline,
          whatsapp_number: input.whatsappNumber,
          phone_number: input.phoneNumber || null,
          address: input.address || null,
          working_hours: input.workingHours || null,
          facebook_url: input.facebookUrl || null,
          instagram_url: input.instagramUrl || null,
          tiktok_url: input.tiktokUrl || null,
          map_url: input.mapUrl || null,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapSettings(data as RawSettings);
    },
  };
}
