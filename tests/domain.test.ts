import { describe, expect, it } from 'vitest';
import { computeOfferSummary, resolveEffectivePrice } from '@/domain/services/pricing';
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  normalizeEgyptianPhone,
} from '@/domain/services/whatsapp';
import { createSlug, safeInternalHref } from '@/domain/services/slug';
import { productSchema } from '@/application/schemas/productSchema';
import type { Product } from '@/domain/entities/product';

describe('Pricing & Offers Domain Logic', () => {
  it('computes valid offer discount and savings accurately', () => {
    const result = computeOfferSummary({
      price: 5000,
      hasOffer: true,
      priceBefore: 5000,
      priceAfter: 4000,
    });
    expect(result.isValidOffer).toBe(true);
    expect(result.currentPrice).toBe(4000);
    expect(result.originalPrice).toBe(5000);
    expect(result.savingsAmount).toBe(1000);
    expect(result.discountPercent).toBe(20);
  });

  it('rejects invalid offer where after >= before', () => {
    const result = computeOfferSummary({
      price: 5000,
      hasOffer: true,
      priceBefore: 5000,
      priceAfter: 5200,
    });
    expect(result.isValidOffer).toBe(false);
    expect(result.discountPercent).toBe(0);
  });

  it('resolves effective price to priceAfter when offer is active', () => {
    expect(resolveEffectivePrice(5000, true, 4200)).toBe(4200);
    expect(resolveEffectivePrice(5000, false, 4200)).toBe(5000);
  });
});

describe('WhatsApp Message Builders', () => {
  it('normalizes Egyptian phone numbers to 20 prefix', () => {
    expect(normalizeEgyptianPhone('010 1234 5678')).toBe('201012345678');
    expect(normalizeEgyptianPhone('+201112223334')).toBe('201112223334');
  });

  it('builds general inquiry link with store name', () => {
    const url = buildGeneralWhatsAppUrl('01012345678', 'شقوير تيك');
    expect(url).toContain('https://wa.me/201012345678?text=');
    expect(decodeURIComponent(url)).toContain('أستفسر عن طلب');
  });

  it('builds product inquiry link including before/after pricing', () => {
    const sample: Product = {
      id: 'p1',
      categoryId: 'c1',
      subcategoryId: null,
      name: 'كاسيت سيارة DSP',
      slug: 'dsp-stereo',
      brand: 'Pioneer',
      description: null,
      condition: 'new',
      price: 2500,
      hasOffer: true,
      priceBefore: 3000,
      priceAfter: 2500,
      stockStatus: 'in_stock',
      tags: [],
      specs: [],
      isFeatured: false,
      images: [],
      createdAt: '',
      updatedAt: '',
    };
    const decoded = decodeURIComponent(
      buildProductWhatsAppUrl({
        phone: '01012345678',
        product: sample,
        categoryName: 'كاسيتات',
        productUrl: 'https://shoqairtech.com/products/dsp-stereo',
      })
    );
    expect(decoded).toContain('كاسيت سيارة DSP');
    expect(decoded).toContain('قبل العرض');
    expect(decoded).toContain('بعد العرض');
    expect(decoded).toContain('https://shoqairtech.com/products/dsp-stereo');
  });
});

describe('Slug & Safety Helpers', () => {
  it('generates Arabic-friendly slugs', () => {
    expect(createSlug('موبايلات آيفون 15')).toBe('موبايلات-آيفون-15');
  });

  it('blocks external/protocol-relative redirect paths', () => {
    expect(safeInternalHref('//evil.com')).toBe('/');
    expect(safeInternalHref('https://evil.com')).toBe('/');
    expect(safeInternalHref('/offers')).toBe('/offers');
  });
});

describe('Product Zod Validation', () => {
  it('fails validation when offer priceAfter >= priceBefore', () => {
    const parsed = productSchema.safeParse({
      categoryId: 'cat-1',
      name: 'هاتف تجربة',
      slug: 'test-phone',
      condition: 'new',
      price: 1000,
      hasOffer: true,
      priceBefore: 1000,
      priceAfter: 1200,
      stockStatus: 'in_stock',
      tags: [],
      specs: [],
      isFeatured: false,
    });
    expect(parsed.success).toBe(false);
  });
});
