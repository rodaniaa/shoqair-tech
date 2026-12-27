'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { ProductImage } from '@/domain/entities/product';
import { CategoryIcon } from '@/presentation/lib/categoryIcon';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  fallbackIcon?: string | null;
}

export function ProductGallery({ images, productName, fallbackIcon }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const current = images[selected];

  if (!current) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-3xl border border-obsidian-border bg-obsidian-card text-neon-cyan/80">
        <CategoryIcon name={fallbackIcon} className="h-24 w-24" />
        <p className="text-sm text-silver-muted">لا توجد صورة مرفوعة حالياً</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-obsidian-border bg-obsidian-card">
        <Image
          src={current.imageUrl}
          alt={productName}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>

      {images.length > 1 ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelected(idx)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                idx === selected ? 'border-gold shadow-gold-glow' : 'border-obsidian-border opacity-70 hover:opacity-100'
              }`}
            >
              <Image src={img.imageUrl} alt={`${productName} ${idx + 1}`} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
