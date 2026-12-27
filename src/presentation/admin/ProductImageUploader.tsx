'use client';

import { useState, type ChangeEvent } from 'react';
import Image from 'next/image';
import { Loader2, Star, Trash2, Upload } from 'lucide-react';
import {
  deleteCatalogImage,
  uploadCatalogImage,
  type UploadResult,
} from '@/infrastructure/storage/supabaseStorageUploader';

export interface UploadedImageDraft extends UploadResult {
  id?: string;
  isPrimary: boolean;
}

interface ProductImageUploaderProps {
  images: UploadedImageDraft[];
  onChange: (next: UploadedImageDraft[]) => void;
  onRemoveExisting?: (img: UploadedImageDraft) => Promise<void>;
}

export function ProductImageUploader({
  images,
  onChange,
  onRemoveExisting,
}: ProductImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const uploaded: UploadedImageDraft[] = [];
      for (const file of files) {
        const res = await uploadCatalogImage(file, 'products');
        uploaded.push({
          ...res,
          isPrimary: images.length === 0 && uploaded.length === 0,
        });
      }
      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الصورة');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleRemove(index: number) {
    const target = images[index];
    if (target.id && onRemoveExisting) {
      await onRemoveExisting(target);
    } else if (target.storagePath) {
      await deleteCatalogImage(target.storagePath);
    }
    const next = images.filter((_, i) => i !== index);
    if (target.isPrimary && next.length > 0) {
      next[0] = { ...next[0], isPrimary: true };
    }
    onChange(next);
  }

  function handlePrimary(index: number) {
    onChange(images.map((img, i) => ({ ...img, isPrimary: i === index })));
  }

  return (
    <div className="space-y-3 rounded-2xl border border-obsidian-border bg-obsidian-elevated/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-silver">صور المنتج</span>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-neon/40 bg-neon/10 px-3.5 text-xs font-bold text-neon-cyan transition hover:bg-neon hover:text-white">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? 'جارٍ الضغط والرفع...' : 'رفع صور'}
          <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" disabled={uploading} />
        </label>
      </div>

      {error ? <p className="text-xs text-red-400">{error}</p> : null}

      {images.length === 0 ? (
        <p className="text-xs text-silver-dim">تُضغط الصور تلقائياً بصيغة WebP لتسريع تصفح المتجر.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {images.map((img, idx) => (
            <div
              key={`${img.imageUrl}-${idx}`}
              className={`group relative aspect-square overflow-hidden rounded-xl border-2 ${
                img.isPrimary ? 'border-gold' : 'border-obsidian-border'
              }`}
            >
              <Image src={img.imageUrl} alt="" fill sizes="120px" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/75 p-1">
                <button
                  type="button"
                  title="تعيين كصورة رئيسية"
                  onClick={() => handlePrimary(idx)}
                  className={`rounded p-1 ${img.isPrimary ? 'text-gold-light' : 'text-silver-muted hover:text-white'}`}
                >
                  <Star className="h-3.5 w-3.5" fill={img.isPrimary ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  title="حذف الصورة"
                  onClick={() => handleRemove(idx)}
                  className="rounded p-1 text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
