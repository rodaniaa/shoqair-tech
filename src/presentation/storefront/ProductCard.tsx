import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle } from 'lucide-react';
import type { Product } from '@/domain/entities/product';
import { computeOfferSummary } from '@/domain/services/pricing';
import { buildProductWhatsAppUrl } from '@/domain/services/whatsapp';
import { CONDITION_LABELS, TAG_LABELS } from '@/domain/types/catalog';
import { Badge } from '@/presentation/ui/Badge';
import { CategoryIcon } from '@/presentation/lib/categoryIcon';
import { PriceBeforeAfter } from '@/presentation/storefront/PriceBeforeAfter';

interface ProductCardProps {
  product: Product;
  whatsappNumber: string;
  categoryName?: string;
  categoryIcon?: string | null;
  subcategoryName?: string | null;
  siteUrl?: string;
}

export function ProductCard({
  product,
  whatsappNumber,
  categoryName,
  categoryIcon,
  subcategoryName,
  siteUrl,
}: ProductCardProps) {
  const offer = computeOfferSummary(product);
  const primaryImage = product.images[0]?.imageUrl;
  const href = `/products/${encodeURIComponent(product.slug)}`;
  const waUrl = buildProductWhatsAppUrl({
    phone: whatsappNumber,
    product,
    categoryName,
    subcategoryName,
    productUrl: siteUrl ? `${siteUrl}${href}` : undefined,
  });

  return (
    <article className="neon-ring-hover group flex h-full flex-col overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card shadow-card">
      <Link href={href} className="relative block aspect-[4/3] w-full overflow-hidden bg-obsidian-elevated">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_center,rgba(0,153,255,0.12),transparent_70%)] text-neon-cyan/80">
            <CategoryIcon name={categoryIcon} className="h-12 w-12" />
            <span className="text-xs text-silver-dim">{categoryName ?? 'شقوير تيك'}</span>
          </div>
        )}

        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {offer.isValidOffer ? (
            <Badge variant="gold" className="bg-gold-metallic text-obsidian border-0">
              عرض -{offer.discountPercent}%
            </Badge>
          ) : null}
          {product.stockStatus === 'out_of_stock' ? (
            <Badge variant="danger">نفذت الكمية</Badge>
          ) : null}
        </div>

        <div className="absolute left-3 top-3">
          <Badge variant="neutral" className="backdrop-blur-md">
            {CONDITION_LABELS[product.condition]}
          </Badge>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] text-silver-muted">
            <span>{subcategoryName || categoryName || 'قسم عام'}</span>
            {product.brand ? <span className="font-semibold text-neon-cyan">{product.brand}</span> : null}
          </div>
          <Link
            href={href}
            className="line-clamp-2 text-base font-bold text-silver transition hover:text-gold-light"
          >
            {product.name}
          </Link>
        </div>

        {product.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {product.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="neon" className="text-[11px]">
                {TAG_LABELS[tag]}
              </Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-auto space-y-3 pt-2">
          <PriceBeforeAfter product={product} size="card" />
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={href}
              className="flex h-9 items-center justify-center rounded-xl border border-obsidian-border bg-obsidian-elevated text-xs font-semibold text-silver transition hover:border-neon/60 hover:text-white"
            >
              التفاصيل
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-bold text-[#052e16] transition hover:brightness-110"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              واتساب
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
