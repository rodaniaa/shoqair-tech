import { z } from 'zod';

export const bannerSchema = z.object({
  title: z.string().trim().min(2, 'العنوان مطلوب').max(120),
  subtitle: z.string().trim().max(220).nullable().optional(),
  imageUrl: z.string().trim().min(1, 'الصورة مطلوبة'),
  ctaLabel: z.string().trim().max(40).nullable().optional(),
  ctaHref: z.string().trim().max(200).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export type BannerFormValues = z.infer<typeof bannerSchema>;

export const settingsSchema = z.object({
  storeName: z.string().trim().min(2, 'اسم المتجر مطلوب').max(80),
  tagline: z.string().trim().min(2, 'الشعار النصي مطلوب').max(140),
  whatsappNumber: z
    .string()
    .trim()
    .min(10, 'أدخل رقم واتساب صحيح')
    .max(20, 'رقم غير صحيح'),
  phoneNumber: z.string().trim().max(20).nullable().optional(),
  address: z.string().trim().max(240).nullable().optional(),
  workingHours: z.string().trim().max(120).nullable().optional(),
  facebookUrl: z.string().trim().url('رابط غير صحيح').or(z.literal('')).nullable().optional(),
  instagramUrl: z.string().trim().url('رابط غير صحيح').or(z.literal('')).nullable().optional(),
  tiktokUrl: z.string().trim().url('رابط غير صحيح').or(z.literal('')).nullable().optional(),
  mapUrl: z.string().trim().url('رابط غير صحيح').or(z.literal('')).nullable().optional(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('أدخل بريداً إلكترونياً صحيحاً'),
  password: z.string().min(6, 'كلمة المرور لا تقل عن 6 أحرف'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
