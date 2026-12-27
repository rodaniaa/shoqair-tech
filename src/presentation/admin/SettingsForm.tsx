'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Save } from 'lucide-react';
import type { StoreSettings } from '@/domain/entities/storeSettings';
import { settingsSchema, type SettingsFormValues } from '@/application/schemas/storeSchemas';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { createSupabaseSettingsRepo } from '@/infrastructure/repositories/supabaseSettingsRepo';
import { Button } from '@/presentation/ui/Button';
import { Input } from '@/presentation/ui/Input';

export function SettingsForm({ initialSettings }: { initialSettings: StoreSettings }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<SettingsFormValues>({
      resolver: zodResolver(settingsSchema),
      defaultValues: {
        storeName: initialSettings.storeName,
        tagline: initialSettings.tagline,
        whatsappNumber: initialSettings.whatsappNumber,
        phoneNumber: initialSettings.phoneNumber ?? '',
        address: initialSettings.address ?? '',
        workingHours: initialSettings.workingHours ?? '',
        facebookUrl: initialSettings.facebookUrl ?? '',
        instagramUrl: initialSettings.instagramUrl ?? '',
        tiktokUrl: initialSettings.tiktokUrl ?? '',
        mapUrl: initialSettings.mapUrl ?? '',
      },
    });

  async function onSubmit(values: SettingsFormValues) {
    setSaved(false);
    const repo = createSupabaseSettingsRepo(createSupabaseBrowserClient());
    await repo.update({
      storeName: values.storeName,
      tagline: values.tagline,
      whatsappNumber: values.whatsappNumber,
      phoneNumber: values.phoneNumber || null,
      address: values.address || null,
      workingHours: values.workingHours || null,
      facebookUrl: values.facebookUrl || null,
      instagramUrl: values.instagramUrl || null,
      tiktokUrl: values.tiktokUrl || null,
      mapUrl: values.mapUrl || null,
    });
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border border-obsidian-border bg-obsidian-card p-6">
      <div>
        <h1 className="text-2xl font-extrabold text-silver">إعدادات المتجر والواتساب</h1>
        <p className="text-sm text-silver-muted">حدّث رقم الواتساب وبيانات الفرع في أي وقت بدون تعديل الكود</p>
      </div>

      {saved ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          تم حفظ الإعدادات بنجاح
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="storeName" label="اسم المتجر" error={errors.storeName?.message} {...register('storeName')} />
        <Input id="tagline" label="الشعار النصي" error={errors.tagline?.message} {...register('tagline')} />
        <Input id="whatsappNumber" dir="ltr" label="رقم الواتساب (بكود مصر 20...)" placeholder="201012345678" error={errors.whatsappNumber?.message} {...register('whatsappNumber')} />
        <Input id="phoneNumber" dir="ltr" label="رقم الهاتف للاتصال" {...register('phoneNumber')} />
        <Input id="address" label="عنوان الفرع" {...register('address')} />
        <Input id="workingHours" label="مواعيد العمل" {...register('workingHours')} />
        <Input id="facebookUrl" dir="ltr" label="رابط فيسبوك" error={errors.facebookUrl?.message} {...register('facebookUrl')} />
        <Input id="instagramUrl" dir="ltr" label="رابط إنستجرام" error={errors.instagramUrl?.message} {...register('instagramUrl')} />
      </div>

      <Button type="submit" loading={isSubmitting} size="lg">
        <Save className="h-4 w-4" aria-hidden="true" />
        حفظ الإعدادات
      </Button>
    </form>
  );
}
