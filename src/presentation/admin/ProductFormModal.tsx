'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Category } from '@/domain/entities/category';
import type { Product } from '@/domain/entities/product';
import type { ProductSpec, ProductTag } from '@/domain/types/catalog';
import { TAG_LABELS } from '@/domain/types/catalog';
import { createSlug } from '@/domain/services/slug';
import { productSchema, type ProductFormValues } from '@/application/schemas/productSchema';
import { saveProductUseCase } from '@/application/use-cases/productUseCases';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { createSupabaseProductRepo } from '@/infrastructure/repositories/supabaseProductRepo';
import { deleteCatalogImage } from '@/infrastructure/storage/supabaseStorageUploader';
import { Modal } from '@/presentation/ui/Modal';
import { Button } from '@/presentation/ui/Button';
import { Input } from '@/presentation/ui/Input';
import { Select } from '@/presentation/ui/Select';
import { Textarea } from '@/presentation/ui/Textarea';
import { OfferPricingFields } from '@/presentation/admin/OfferPricingFields';
import { SpecsEditor } from '@/presentation/admin/SpecsEditor';
import { ProductImageUploader, type UploadedImageDraft } from '@/presentation/admin/ProductImageUploader';

interface ProductFormModalProps {
  open: boolean;
  editing: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const ALL_TAGS: ProductTag[] = ['new_arrival', 'best_seller', 'guaranteed'];

export function ProductFormModal({ open, editing, categories, onClose, onSaved }: ProductFormModalProps) {
  const [images, setImages] = useState<UploadedImageDraft[]>([]);
  const [specs, setSpecs] = useState<ProductSpec[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mainCategories = categories.filter((c) => c.parentId === null);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } =
    useForm<ProductFormValues>({
      resolver: zodResolver(productSchema),
      defaultValues: {
        categoryId: mainCategories[0]?.id ?? '',
        subcategoryId: null,
        name: '',
        slug: '',
        brand: '',
        description: '',
        condition: 'new',
        price: 0,
        hasOffer: false,
        priceBefore: null,
        priceAfter: null,
        stockStatus: 'in_stock',
        tags: [],
        specs: [],
        isFeatured: false,
      },
    });

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (editing) {
      reset({
        categoryId: editing.categoryId,
        subcategoryId: editing.subcategoryId,
        name: editing.name,
        slug: editing.slug,
        brand: editing.brand ?? '',
        description: editing.description ?? '',
        condition: editing.condition,
        price: editing.price,
        hasOffer: editing.hasOffer,
        priceBefore: editing.priceBefore,
        priceAfter: editing.priceAfter,
        stockStatus: editing.stockStatus,
        tags: editing.tags,
        specs: editing.specs,
        isFeatured: editing.isFeatured,
      });
      setSpecs(editing.specs);
      setImages(
        editing.images.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
          storagePath: img.storagePath,
          isPrimary: img.isPrimary,
        }))
      );
    } else {
      reset({
        categoryId: mainCategories[0]?.id ?? '',
        subcategoryId: null,
        name: '',
        slug: '',
        brand: '',
        description: '',
        condition: 'new',
        price: 0,
        hasOffer: false,
        priceBefore: null,
        priceAfter: null,
        stockStatus: 'in_stock',
        tags: ['guaranteed'],
        specs: [],
        isFeatured: false,
      });
      setSpecs([]);
      setImages([]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  const selectedCategoryId = watch('categoryId');
  const subcategories = categories.filter((c) => c.parentId === selectedCategoryId);
  const selectedTags = watch('tags') ?? [];

  function toggleTag(tag: ProductTag) {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    setValue('tags', next);
  }

  async function onSubmit(values: ProductFormValues) {
    setErrorMsg(null);
    try {
      const repo = createSupabaseProductRepo(createSupabaseBrowserClient());
      const cleanSpecs = specs.filter((s) => s.label.trim() && s.value.trim());
      const saved = await saveProductUseCase(
        repo,
        {
          categoryId: values.categoryId,
          subcategoryId: values.subcategoryId || null,
          name: values.name,
          slug: createSlug(values.slug || values.name),
          brand: values.brand || null,
          description: values.description || null,
          condition: values.condition,
          price: values.price,
          hasOffer: values.hasOffer,
          priceBefore: values.hasOffer ? values.priceBefore ?? null : null,
          priceAfter: values.hasOffer ? values.priceAfter ?? null : null,
          stockStatus: values.stockStatus,
          tags: values.tags,
          specs: cleanSpecs,
          isFeatured: values.isFeatured,
        },
        editing?.id
      );

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (!img.id) {
          await repo.addImage(saved.id, {
            imageUrl: img.imageUrl,
            storagePath: img.storagePath,
            isPrimary: img.isPrimary,
            sortOrder: i,
          });
        } else if (img.isPrimary) {
          await repo.setPrimaryImage(saved.id, img.id);
        }
      }

      await onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء حفظ المنتج');
    }
  }

  return (
    <Modal open={open} title={editing ? 'تعديل المنتج' : 'إضافة منتج جديد'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMsg ? (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {errorMsg}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Select id="categoryId" label="القسم الرئيسي" error={errors.categoryId?.message} {...register('categoryId')}>
            <option value="">اختر القسم الرئيسي</option>
            {mainCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>

          <Select id="subcategoryId" label="القسم الفرعي (اختياري)" {...register('subcategoryId')}>
            <option value="">بدون قسم فرعي</option>
            {subcategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>

        <Input
          id="name"
          label="اسم المنتج"
          error={errors.name?.message}
          {...register('name', {
            onChange: (e) => { if (!editing) setValue('slug', createSlug(e.target.value)); },
          })}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Input id="brand" label="الماركة (اختياري)" placeholder="Apple / Samsung / Pioneer" {...register('brand')} />
          <Select id="condition" label="الحالة" {...register('condition')}>
            <option value="new">جديد</option>
            <option value="used">مستعمل</option>
            <option value="refurbished">فرز ممتاز</option>
          </Select>
        </div>

        <OfferPricingFields
          register={register}
          errors={errors}
          hasOffer={watch('hasOffer')}
          priceBefore={watch('priceBefore')}
          priceAfter={watch('priceAfter')}
          price={watch('price')}
        />

        <ProductImageUploader
          images={images}
          onChange={setImages}
          onRemoveExisting={async (img) => {
            if (!img.id) return;
            const repo = createSupabaseProductRepo(createSupabaseBrowserClient());
            await repo.removeImage(img.id);
            await deleteCatalogImage(img.storagePath);
          }}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Select id="stockStatus" label="حالة التوفر" {...register('stockStatus')}>
            <option value="in_stock">متوفر</option>
            <option value="out_of_stock">نفذت الكمية</option>
            <option value="hidden">مخفي مؤقتاً</option>
          </Select>
          <label className="mt-7 flex items-center gap-2 text-sm text-silver">
            <input type="checkbox" {...register('isFeatured')} className="h-4 w-4 accent-[#F5B301]" />
            منتج مميز بالرئيسية
          </label>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-silver">وسوم التسويق</span>
          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    active ? 'border-neon bg-neon/20 text-neon-cyan' : 'border-obsidian-border text-silver-muted'
                  }`}
                >
                  {TAG_LABELS[tag]}
                </button>
              );
            })}
          </div>
        </div>

        <Textarea id="description" label="وصف المنتج (اختياري)" {...register('description')} />

        <SpecsEditor specs={specs} onChange={setSpecs} />

        <div className="flex justify-end gap-2 border-t border-obsidian-border pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>إلغاء</Button>
          <Button type="submit" loading={isSubmitting}>حفظ المنتج</Button>
        </div>
      </form>
    </Modal>
  );
}
