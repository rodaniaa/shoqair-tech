'use client';

import { useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit2, Plus, Trash2, Upload } from 'lucide-react';
import type { Category } from '@/domain/entities/category';
import { createSlug } from '@/domain/services/slug';
import { categorySchema, type CategoryFormValues } from '@/application/schemas/categorySchema';
import { deleteCategorySafeUseCase, saveCategoryUseCase } from '@/application/use-cases/categoryUseCases';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { createSupabaseCategoryRepo } from '@/infrastructure/repositories/supabaseCategoryRepo';
import { uploadCatalogImage } from '@/infrastructure/storage/supabaseStorageUploader';
import { AVAILABLE_CATEGORY_ICONS, CategoryIcon } from '@/presentation/lib/categoryIcon';
import { Badge } from '@/presentation/ui/Badge';
import { Button } from '@/presentation/ui/Button';
import { Input } from '@/presentation/ui/Input';
import { Select } from '@/presentation/ui/Select';
import { Modal } from '@/presentation/ui/Modal';

export function CategoriesManager({ initialCategories }: { initialCategories: Category[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [editing, setEditing] = useState<Category | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const mainCategories = categories.filter((c) => c.parentId === null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<CategoryFormValues>({
      resolver: zodResolver(categorySchema),
      defaultValues: { parentId: null, name: '', slug: '', description: '', imageUrl: '', iconName: 'Smartphone', sortOrder: 0, isActive: true },
    });

  function openNew(parentId: string | null = null) {
    setEditing(null);
    reset({ parentId, name: '', slug: '', description: '', imageUrl: '', iconName: 'Smartphone', sortOrder: 0, isActive: true });
    setModalOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    reset({
      parentId: cat.parentId,
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? '',
      imageUrl: cat.imageUrl ?? '',
      iconName: cat.iconName ?? 'LayoutGrid',
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  }

  async function refresh() {
    const repo = createSupabaseCategoryRepo(createSupabaseBrowserClient());
    setCategories(await repo.listAll(true));
    router.refresh();
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadCatalogImage(file, 'categories');
      setValue('imageUrl', res.imageUrl);
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'فشل رفع الصورة' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function onSubmit(values: CategoryFormValues) {
    setFeedback(null);
    try {
      const repo = createSupabaseCategoryRepo(createSupabaseBrowserClient());
      await saveCategoryUseCase(
        repo,
        {
          parentId: values.parentId || null,
          name: values.name,
          slug: createSlug(values.slug || values.name),
          description: values.description || null,
          imageUrl: values.imageUrl || null,
          iconName: values.iconName || null,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        },
        editing?.id
      );
      setModalOpen(false);
      setFeedback({ type: 'success', text: editing ? 'تم تحديث القسم بنجاح' : 'تم إضافة القسم بنجاح' });
      await refresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ' });
    }
  }

  async function handleDelete(cat: Category) {
    if (!window.confirm(`هل أنت متأكد من حذف القسم "${cat.name}"؟`)) return;
    setFeedback(null);
    const repo = createSupabaseCategoryRepo(createSupabaseBrowserClient());
    const result = await deleteCategorySafeUseCase(repo, cat.id);
    if (!result.ok) {
      setFeedback({ type: 'error', text: result.reason });
      return;
    }
    setFeedback({ type: 'success', text: 'تم حذف القسم بنجاح' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-silver">الأقسام الرئيسية والفرعية</h1>
          <p className="text-sm text-silver-muted">أضف وعدّل الأقسام مثل موبايلات، كاسيتات، إكسسوارات وأقسامها الفرعية</p>
        </div>
        <Button onClick={() => openNew(null)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          إضافة قسم رئيسي
        </Button>
      </div>

      {feedback ? (
        <div
          className={`rounded-xl border p-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-500/40 bg-red-500/10 text-red-300'
              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="space-y-4">
        {mainCategories.map((main) => {
          const subs = categories.filter((c) => c.parentId === main.id);
          return (
            <div key={main.id} className="rounded-2xl border border-obsidian-border bg-obsidian-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neon/40 bg-neon/10 text-neon-cyan">
                    <CategoryIcon name={main.iconName} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-silver">{main.name}</h2>
                      <Badge variant={main.isActive ? 'success' : 'danger'}>
                        {main.isActive ? 'ظاهر' : 'مخفي'}
                      </Badge>
                    </div>
                    <p className="text-xs text-silver-dim">الترتيب: {main.sortOrder} • {subs.length} قسم فرعي</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => openNew(main.id)}>
                    <Plus className="h-3.5 w-3.5" /> قسم فرعي
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(main)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(main)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {subs.length > 0 ? (
                <div className="mt-4 grid gap-2 border-t border-obsidian-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  {subs.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between rounded-xl border border-obsidian-border bg-obsidian-elevated px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <CategoryIcon name={sub.iconName} className="h-4 w-4 text-gold-light" />
                        <span className="text-sm font-semibold text-silver">{sub.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <button type="button" onClick={() => openEdit(sub)} className="rounded p-1.5 text-silver-muted hover:bg-white/10 hover:text-white">
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => handleDelete(sub)} className="rounded p-1.5 text-red-400 hover:bg-red-500/15">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} title={editing ? 'تعديل القسم' : 'إضافة قسم جديد'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select id="parentId" label="تابع لقسم رئيسي (اتركه فارغاً لإنشاء قسم رئيسي)" {...register('parentId')}>
            <option value="">قسم رئيسي</option>
            {mainCategories.filter((c) => c.id !== editing?.id).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>

          <Input
            id="name"
            label="اسم القسم"
            error={errors.name?.message}
            {...register('name', {
              onChange: (e) => {
                if (!editing) setValue('slug', createSlug(e.target.value));
              },
            })}
          />
          <Input id="slug" dir="ltr" label="الرابط المختصر (Slug)" error={errors.slug?.message} {...register('slug')} />
          <Input id="description" label="وصف مختصر (اختياري)" {...register('description')} />

          <div className="grid grid-cols-2 gap-3">
            <Select id="iconName" label="الأيقونة" {...register('iconName')}>
              {AVAILABLE_CATEGORY_ICONS.map((icon) => (
                <option key={icon} value={icon}>{icon}</option>
              ))}
            </Select>
            <Input id="sortOrder" type="number" label="ترتيب الظهور" {...register('sortOrder', { valueAsNumber: true })} />
          </div>

          <div className="flex items-center gap-3">
            <Input id="imageUrl" dir="ltr" label="صورة القسم (اختياري)" className="flex-1" {...register('imageUrl')} />
            <label className="mt-6 flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-neon/40 bg-neon/10 px-3 text-xs font-bold text-neon-cyan">
              <Upload className="h-4 w-4" />
              {uploading ? '...' : 'رفع'}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm text-silver">
            <input type="checkbox" checked={watch('isActive')} onChange={(e) => setValue('isActive', e.target.checked)} className="h-4 w-4 accent-[#F5B301]" />
            ظاهر في المتجر
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>إلغاء</Button>
            <Button type="submit" loading={isSubmitting}>حفظ القسم</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
