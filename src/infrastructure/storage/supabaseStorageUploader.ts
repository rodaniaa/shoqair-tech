import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { compressImageToWebP } from '@/infrastructure/storage/imageCompressor';

const BUCKET = 'catalog';
const MAX_BYTES = 5 * 1024 * 1024;

export interface UploadResult {
  imageUrl: string;
  storagePath: string;
}

export async function uploadCatalogImage(
  file: File,
  folder: 'products' | 'categories' | 'banners'
): Promise<UploadResult> {
  const compressed = await compressImageToWebP(file);
  if (compressed.size > MAX_BYTES) {
    throw new Error('حجم الصورة يتجاوز الحد المسموح (5 ميجابايت)');
  }

  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.webp`;
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, compressed, {
    contentType: 'image/webp',
    upsert: false,
  });

  if (error) throw new Error(`فشل رفع الصورة: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return { imageUrl: data.publicUrl, storagePath: fileName };
}

export async function deleteCatalogImage(storagePath: string): Promise<void> {
  if (!storagePath) return;
  const supabase = createSupabaseBrowserClient();
  await supabase.storage.from(BUCKET).remove([storagePath]);
}
