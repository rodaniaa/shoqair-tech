import type { Category } from '@/domain/entities/category';
import type { Product, ProductImage } from '@/domain/entities/product';
import type { Banner } from '@/domain/entities/banner';
import type { StoreSettings } from '@/domain/entities/storeSettings';
import type { ProductCondition, ProductSpec, ProductTag, StockStatus } from '@/domain/types/catalog';

export interface RawCategory {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  icon_name: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RawProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string;
  is_primary: boolean;
  sort_order: number;
}

export interface RawProduct {
  id: string;
  category_id: string;
  subcategory_id: string | null;
  name: string;
  slug: string;
  brand: string | null;
  description: string | null;
  condition: ProductCondition;
  price: number | string;
  has_offer: boolean;
  price_before: number | string | null;
  price_after: number | string | null;
  stock_status: StockStatus;
  tags: string[] | null;
  specs: ProductSpec[] | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  product_images?: RawProductImage[] | null;
}

export interface RawBanner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  cta_label: string | null;
  cta_href: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface RawSettings {
  id: number;
  store_name: string;
  tagline: string;
  whatsapp_number: string;
  phone_number: string | null;
  address: string | null;
  working_hours: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  map_url: string | null;
}

export function mapCategory(row: RawCategory): Category {
  return {
    id: row.id,
    parentId: row.parent_id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
    iconName: row.icon_name,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProductImage(row: RawProductImage): ProductImage {
  return {
    id: row.id,
    productId: row.product_id,
    imageUrl: row.image_url,
    storagePath: row.storage_path,
    isPrimary: row.is_primary,
    sortOrder: row.sort_order,
  };
}

export function mapProduct(row: RawProduct): Product {
  const images = (row.product_images ?? [])
    .map(mapProductImage)
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);

  return {
    id: row.id,
    categoryId: row.category_id,
    subcategoryId: row.subcategory_id,
    name: row.name,
    slug: row.slug,
    brand: row.brand,
    description: row.description,
    condition: row.condition,
    price: Number(row.price),
    hasOffer: row.has_offer,
    priceBefore: row.price_before !== null ? Number(row.price_before) : null,
    priceAfter: row.price_after !== null ? Number(row.price_after) : null,
    stockStatus: row.stock_status,
    tags: (row.tags ?? []) as ProductTag[],
    specs: Array.isArray(row.specs) ? row.specs : [],
    isFeatured: row.is_featured,
    images,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBanner(row: RawBanner): Banner {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.image_url,
    ctaLabel: row.cta_label,
    ctaHref: row.cta_href,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export function mapSettings(row: RawSettings): StoreSettings {
  return {
    id: row.id,
    storeName: row.store_name,
    tagline: row.tagline,
    whatsappNumber: row.whatsapp_number,
    phoneNumber: row.phone_number,
    address: row.address,
    workingHours: row.working_hours,
    facebookUrl: row.facebook_url,
    instagramUrl: row.instagram_url,
    tiktokUrl: row.tiktok_url,
    mapUrl: row.map_url,
  };
}
