import type { Product } from '@/domain/entities/product';
import { computeOfferSummary, formatEgp } from '@/domain/services/pricing';
import { CONDITION_LABELS } from '@/domain/types/catalog';

export function normalizeEgyptianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('20')) return digits;
  if (digits.startsWith('0')) return `20${digits.slice(1)}`;
  return `20${digits}`;
}

export function buildGeneralWhatsAppUrl(phone: string, storeName = 'شقوير تيك'): string {
  const normalized = normalizeEgyptianPhone(phone);
  const message = `السلام عليكم، أستفسر عن طلب من متجر ${storeName}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export interface ProductWhatsAppContext {
  phone: string;
  product: Product;
  categoryName?: string;
  subcategoryName?: string | null;
  productUrl?: string;
}

export function buildProductWhatsAppUrl(ctx: ProductWhatsAppContext): string {
  const normalized = normalizeEgyptianPhone(ctx.phone);
  const offer = computeOfferSummary(ctx.product);
  const categoryLine = ctx.subcategoryName
    ? `${ctx.categoryName ?? ''} / ${ctx.subcategoryName}`
    : ctx.categoryName ?? '';

  const lines = [
    'السلام عليكم، أريد الاستفسار عن المنتج التالي:',
    `المنتج: ${ctx.product.name}`,
    categoryLine ? `القسم: ${categoryLine}` : null,
    `الحالة: ${CONDITION_LABELS[ctx.product.condition]}`,
    offer.isValidOffer && offer.originalPrice !== null
      ? `السعر قبل العرض: ${formatEgp(offer.originalPrice)} | بعد العرض: ${formatEgp(offer.currentPrice)} (خصم ${offer.discountPercent}%)`
      : `السعر: ${formatEgp(offer.currentPrice)}`,
    ctx.productUrl ? `الرابط: ${ctx.productUrl}` : null,
  ].filter(Boolean);

  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.join('\n'))}`;
}
