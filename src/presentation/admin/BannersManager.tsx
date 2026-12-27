'use client';

import { useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Upload } from 'lucide-react';
import type { Banner } from '@/domain/entities/banner';
import { bannerSchema, type BannerFormValues } from '@/application/schemas/storeSchemas';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { createSupabaseBannerRepo } from '@/infrastructure/repositories/supabaseBannerRepo';
import { uploadCatalogImage } from '@/infrastructure/storage/supabaseStorageUploader';
import { Button } from '@/presentation/ui/Button';
import { Input } from '@/presentation/ui/Input';
import { Modal } from '@/presentation/ui/Modal';

export function BannersManager({ initialBanners }: { initialBanners: Banner[] }) {
  const router = useRouter();
  const [banners, setBanners] = useState(initialBanners);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<BannerFormValues>({
      resolver: zodResolver(bannerSchema),
      defaultValues: { title: '', subtitle: '', imageUrl: '', ctaLabel: 'تصفح العروض', ctaHref: '/offers', sortOrder: 0, isActive: true },
    });

  async function refresh() {
    const repo = createSupabaseBannerRepo(createSupabaseBrowserClient());
    setBanners(await repo.listAll(true));
    router.refresh();
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadCatalogImage(file, 'banners');
      setValue('imageUrl', res.imageUrl);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function onSubmit(values: BannerFormValues) {
    const repo = createSupabaseBannerRepo(createSupabaseBrowserClient());
    await repo.create(values);
    setOpen(false);
    reset();
    await refresh();
  }

  async function handleDelete(id: string) {
    if (!window.confirm('هل تريد حذف هذا البنر؟')) return;
    const repo = createSupabaseBannerRepo(createSupabaseBrowserClient());
    await repo.remove(id);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-silver">البنرات المتحركة</h1>
          <p className="text-sm text-silver-muted">تحكم في سلايدر الصفحة الرئيسية</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> إضافة بنر</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card">
            <div className="relative aspect-[16/9] bg-obsidian-elevated">
              <Image src={b.imageUrl} alt={b.title} fill sizes="480px" className="object-cover" />
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="font-bold text-silver">{b.title}</p>
                {b.subtitle ? <p className="text-xs text-silver-muted">{b.subtitle}</p> : null}
              </div>
              <Button size="sm" variant="danger" onClick={() => handleDelete(b.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} title="إضافة بنر جديد" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input id="title" label="العنوان الرئيسي" error={errors.title?.message} {...register('title')} />
          <Input id="subtitle" label="وصف مختصر" {...register('subtitle')} />
          <div className="flex items-center gap-2">
            <Input id="imageUrl" dir="ltr" label="رابط الصورة" className="flex-1" error={errors.imageUrl?.message} {...register('imageUrl')} />
            <label className="mt-6 flex h-11 cursor-pointer items-center gap-1 rounded-xl border border-neon/40 bg-neon/10 px-3 text-xs font-bold text-neon-cyan">
              <Upload className="h-4 w-4" /> {uploading ? '...' : 'رفع'}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input id="ctaLabel" label="نص الزر" {...register('ctaLabel')} />
            <Input id="ctaHref" dir="ltr" label="رابط داخلي" {...register('ctaHref')} />
          </div>
          <label className="flex items-center gap-2 text-sm text-silver">
            <input type="checkbox" checked={watch('isActive')} onChange={(e) => setValue('isActive', e.target.checked)} className="h-4 w-4 accent-[#F5B301]" />
            فعّال
          </label>
          <Button type="submit" loading={isSubmitting} className="w-full">حفظ البنر</Button>
        </form>
      </Modal>
    </div>
  );
}
