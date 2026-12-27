import { isSupabaseConfigured } from '@/infrastructure/supabase/config';
import { createSupabaseServerClient } from '@/infrastructure/supabase/server';
import { createSupabaseCategoryRepo } from '@/infrastructure/repositories/supabaseCategoryRepo';
import { createSupabaseProductRepo } from '@/infrastructure/repositories/supabaseProductRepo';
import { createSupabaseBannerRepo } from '@/infrastructure/repositories/supabaseBannerRepo';
import { createSupabaseSettingsRepo } from '@/infrastructure/repositories/supabaseSettingsRepo';
import {
  demoBannerRepo,
  demoCategoryRepo,
  demoProductRepo,
  demoSettingsRepo,
} from '@/infrastructure/demo/demoRepositories';

export async function getServerRepositories() {
  if (!isSupabaseConfigured()) {
    return {
      isDemoMode: true,
      categories: demoCategoryRepo,
      products: demoProductRepo,
      banners: demoBannerRepo,
      settings: demoSettingsRepo,
    };
  }

  const client = await createSupabaseServerClient();
  return {
    isDemoMode: false,
    categories: createSupabaseCategoryRepo(client),
    products: createSupabaseProductRepo(client),
    banners: createSupabaseBannerRepo(client),
    settings: createSupabaseSettingsRepo(client),
  };
}
