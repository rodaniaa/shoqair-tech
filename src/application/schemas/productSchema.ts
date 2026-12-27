import { z } from 'zod';

export const productSpecSchema = z.object({
  label: z.string().trim().min(1, 'المواصفة مطلوبة').max(60),
  value: z.string().trim().min(1, 'القيمة مطلوبة').max(160),
});

const optionalPositiveNumber = z.preprocess(
  (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  },
  z.number().nullable().optional()
);

export const productSchema = z
  .object({
    categoryId: z.string().min(1, 'يرجى اختيار القسم الرئيسي'),
    subcategoryId: z.string().nullable().optional().transform((v) => (v ? v : null)),
    name: z.string().trim().min(2, 'اسم المنتج لا يقل عن حرفين').max(140),
    slug: z.string().trim().min(2, 'الرابط المختصر مطلوب').max(160),
    brand: z.string().trim().max(80).nullable().optional(),
    description: z.string().trim().max(2500).nullable().optional(),
    condition: z.enum(['new', 'used', 'refurbished']).default('new'),
    price: z.preprocess((v) => (v === '' || Number.isNaN(Number(v)) ? 0 : Number(v)), z.number().min(0, 'السعر يجب أن يكون رقماً موجباً')),
    hasOffer: z.boolean().default(false),
    priceBefore: optionalPositiveNumber,
    priceAfter: optionalPositiveNumber,
    stockStatus: z.enum(['in_stock', 'out_of_stock', 'hidden']).default('in_stock'),
    tags: z.array(z.enum(['new_arrival', 'best_seller', 'guaranteed'])).default([]),
    specs: z.array(productSpecSchema).default([]),
    isFeatured: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.hasOffer) {
      if (!data.priceBefore || data.priceBefore <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['priceBefore'],
          message: 'أدخل السعر قبل العرض بشكل صحيح',
        });
      }
      if (!data.priceAfter || data.priceAfter <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['priceAfter'],
          message: 'أدخل السعر بعد العرض بشكل صحيح',
        });
      }
      if (data.priceBefore && data.priceAfter && data.priceAfter >= data.priceBefore) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['priceAfter'],
          message: 'السعر بعد العرض يجب أن يكون أقل من السعر قبل العرض',
        });
      }
    } else if (!data.price || data.price <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['price'],
        message: 'أدخل سعر المنتج بشكل صحيح',
      });
    }
  });

export type ProductFormValues = z.infer<typeof productSchema>;
