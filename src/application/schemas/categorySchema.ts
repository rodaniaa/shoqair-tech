import { z } from 'zod';

export const categorySchema = z.object({
  parentId: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  name: z.string().trim().min(2, 'اسم القسم لا يقل عن حرفين').max(80, 'الاسم طويل جداً'),
  slug: z.string().trim().min(2, 'الرابط المختصر مطلوب').max(120),
  description: z.string().trim().max(400).nullable().optional(),
  imageUrl: z.string().trim().url('رابط الصورة غير صحيح').or(z.literal('')).nullable().optional(),
  iconName: z.string().trim().max(50).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
