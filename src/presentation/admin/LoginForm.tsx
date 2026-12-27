'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Lock } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '@/application/schemas/storeSchemas';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { Button } from '@/presentation/ui/Button';
import { Input } from '@/presentation/ui/Input';

export function LoginForm({ isConfigured }: { isConfigured: boolean }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  if (!isConfigured) {
    return (
      <div className="space-y-4 rounded-2xl border border-gold/40 bg-gold/10 p-5 text-sm text-gold-light">
        <div className="flex items-center gap-2 font-bold">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
          يلزم ربط مشروع Supabase أولاً
        </div>
        <ol className="list-decimal space-y-1.5 pr-5 text-xs text-silver-muted">
          <li>أنشئ مشروعاً مجانياً على Supabase ونفّذ ملفي SQL في مجلد <code className="font-mono">supabase/</code>.</li>
          <li>أنشئ حساب أدمن واحد داخل Supabase Auth بنفس الإيميل.</li>
          <li>انسخ <code className="font-mono">.env.example</code> إلى <code className="font-mono">.env.local</code> وضع القيم ثم أعد تشغيل الخادم.</li>
        </ol>
      </div>
    );
  }

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (error) {
      setServerError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      return;
    }
    router.push('/admin');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError ? (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      ) : null}

      <Input
        id="email"
        type="email"
        dir="ltr"
        label="البريد الإلكتروني"
        placeholder="admin@shoqairtech.com"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        id="password"
        type="password"
        dir="ltr"
        label="كلمة المرور"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        <Lock className="h-4 w-4" aria-hidden="true" />
        دخول لوحة التحكم
      </Button>
    </form>
  );
}
