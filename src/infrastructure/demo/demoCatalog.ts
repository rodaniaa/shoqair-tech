import type { Banner } from '@/domain/entities/banner';
import type { Category } from '@/domain/entities/category';
import type { Product } from '@/domain/entities/product';

const NOW = '2026-12-27T12:00:00.000Z';

export const DEMO_CATEGORIES: Category[] = [
  { id: 'cat-mobiles', parentId: null, name: 'موبايلات', slug: 'mobiles', description: 'أحدث الهواتف الذكية الأصلية بضمان وجودة مضمونة', imageUrl: null, iconName: 'Smartphone', sortOrder: 1, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'cat-car-audio', parentId: null, name: 'كاسيتات', slug: 'car-audio', description: 'كاسيتات وشاشات أندرويد وسماعات وأنظمة صوت للسيارات', imageUrl: null, iconName: 'Disc3', sortOrder: 2, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'cat-accessories', parentId: null, name: 'إكسسوارات', slug: 'accessories', description: 'سماعات وشواحن وجرابات وكماليات أصلية لجميع الأجهزة', imageUrl: null, iconName: 'Headphones', sortOrder: 3, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-iphones', parentId: 'cat-mobiles', name: 'آيفون', slug: 'iphones', description: null, imageUrl: null, iconName: 'Smartphone', sortOrder: 1, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-samsung', parentId: 'cat-mobiles', name: 'سامسونج', slug: 'samsung', description: null, imageUrl: null, iconName: 'Smartphone', sortOrder: 2, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-screens', parentId: 'cat-car-audio', name: 'شاشات أندرويد', slug: 'android-screens', description: null, imageUrl: null, iconName: 'Monitor', sortOrder: 1, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-stereos', parentId: 'cat-car-audio', name: 'كاسيتات سيارات', slug: 'car-stereos', description: null, imageUrl: null, iconName: 'Radio', sortOrder: 2, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-speakers', parentId: 'cat-car-audio', name: 'سماعات وصب ووفر', slug: 'car-speakers', description: null, imageUrl: null, iconName: 'Speaker', sortOrder: 3, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-headphones', parentId: 'cat-accessories', name: 'سماعات وهيدسيت', slug: 'headphones', description: null, imageUrl: null, iconName: 'Headphones', sortOrder: 1, isActive: true, createdAt: NOW, updatedAt: NOW },
  { id: 'sub-chargers', parentId: 'cat-accessories', name: 'شواحن وكابلات', slug: 'chargers-cables', description: null, imageUrl: null, iconName: 'Zap', sortOrder: 2, isActive: true, createdAt: NOW, updatedAt: NOW },
];

export const DEMO_BANNERS: Banner[] = [
  {
    id: 'ban-1',
    title: 'كل جديد في عالم التكنولوجيا',
    subtitle: 'موبايلات أصلية، كاسيتات وشاشات سيارات، وإكسسوارات بجودة مضمونة وأقوى العروض',
    imageUrl: '/brand/logo.jpg',
    ctaLabel: 'تصفح العروض الآن',
    ctaHref: '/offers',
    sortOrder: 1,
    isActive: true,
    createdAt: NOW,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'prod-1', categoryId: 'cat-mobiles', subcategoryId: 'sub-iphones',
    name: 'آيفون 15 برو ماكس 256 جيجا', slug: 'iphone-15-pro-max-256', brand: 'Apple',
    description: 'تصميم تيتانيوم فاخر، كاميرا احترافية ومعالج A17 Pro — ضمان معتمد وجودة مضمونة.',
    condition: 'new', price: 58500, hasOffer: true, priceBefore: 63000, priceAfter: 58500,
    stockStatus: 'in_stock', tags: ['best_seller', 'guaranteed'],
    specs: [{ label: 'المساحة', value: '256 جيجابايت' }, { label: 'الشاشة', value: '6.7 بوصة OLED' }, { label: 'الضمان', value: 'سنة كاملة' }],
    isFeatured: true, images: [], createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'prod-2', categoryId: 'cat-mobiles', subcategoryId: 'sub-samsung',
    name: 'سامسونج جالاكسي S24 ألترا 512 جيجا', slug: 'samsung-s24-ultra-512', brand: 'Samsung',
    description: 'أداء استثنائي مع قلم S Pen وكاميرا 200 ميجابيكسل وبطارية تدوم طوال اليوم.',
    condition: 'new', price: 51900, hasOffer: true, priceBefore: 56000, priceAfter: 51900,
    stockStatus: 'in_stock', tags: ['new_arrival', 'guaranteed'],
    specs: [{ label: 'المساحة', value: '512 جيجابايت' }, { label: 'الرام', value: '12 جيجابايت' }],
    isFeatured: true, images: [], createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'prod-3', categoryId: 'cat-car-audio', subcategoryId: 'sub-stereos',
    name: 'كاسيت سيارة بلوتوث ديجيتال DSP', slug: 'car-stereo-bluetooth-dsp', brand: 'Pioneer',
    description: 'كاسيت سيارة عالي النقاء مع بلوتوث 5.0، منفذ USB مزدوج وإضاءة نيون زرقاء.',
    condition: 'new', price: 2450, hasOffer: true, priceBefore: 2950, priceAfter: 2450,
    stockStatus: 'in_stock', tags: ['best_seller', 'guaranteed'],
    specs: [{ label: 'القدرة', value: '4x50 وات' }, { label: 'الاتصال', value: 'بلوتوث / USB / AUX' }],
    isFeatured: true, images: [], createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'prod-4', categoryId: 'cat-car-audio', subcategoryId: 'sub-screens',
    name: 'شاشة أندرويد سيارة 9 بوصة CarPlay', slug: 'android-car-screen-9', brand: 'Shoqair Select',
    description: 'شاشة لمس IPS عالية الدقة تدعم Apple CarPlay و Android Auto مع كاميرا خلفية.',
    condition: 'new', price: 5800, hasOffer: false, priceBefore: null, priceAfter: null,
    stockStatus: 'in_stock', tags: ['new_arrival', 'guaranteed'],
    specs: [{ label: 'المقاس', value: '9 بوصة' }, { label: 'الذاكرة', value: '4 / 64 جيجابايت' }],
    isFeatured: true, images: [], createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'prod-5', categoryId: 'cat-accessories', subcategoryId: 'sub-headphones',
    name: 'هيدسيت بلوتوث ستيريو بإضاءة LED', slug: 'wireless-led-headset', brand: 'JBL',
    description: 'عزل ضوضاء ممتاز، باس قوي وبطارية حتى 40 ساعة مع إضاءة نيون عصرية.',
    condition: 'new', price: 1350, hasOffer: true, priceBefore: 1750, priceAfter: 1350,
    stockStatus: 'in_stock', tags: ['best_seller'],
    specs: [{ label: 'البطارية', value: '40 ساعة' }, { label: 'البلوتوث', value: 'إصدار 5.3' }],
    isFeatured: true, images: [], createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'prod-6', categoryId: 'cat-accessories', subcategoryId: 'sub-chargers',
    name: 'شاحن سريع 65 وات GaN بمنفذين', slug: 'fast-charger-65w-gan', brand: 'Anker',
    description: 'شحن فائق السرعة وآمن للموبايلات والأجهزة اللوحية بتقنية GaN المدمجة.',
    condition: 'new', price: 890, hasOffer: false, priceBefore: null, priceAfter: null,
    stockStatus: 'in_stock', tags: ['guaranteed'],
    specs: [{ label: 'القدرة', value: '65 وات' }, { label: 'المنافذ', value: '2 Type-C' }],
    isFeatured: false, images: [], createdAt: NOW, updatedAt: NOW,
  },
];
