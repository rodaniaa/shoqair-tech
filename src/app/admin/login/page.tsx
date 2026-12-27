import Image from 'next/image';
import Link from 'next/link';
import { isSupabaseConfigured } from '@/infrastructure/supabase/config';
import { LoginForm } from '@/presentation/admin/LoginForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تسجيل دخول الأدمن' };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="glass-surface w-full max-w-md space-y-6 rounded-3xl p-8 shadow-card">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-gold/60 shadow-gold-glow">
            <Image src="/brand/logo.jpg" alt="شقوير تيك" fill sizes="80px" className="object-cover" />
          </div>
          <div>
            <h1 className="gold-text text-2xl font-extrabold">شقوير تيك</h1>
            <p className="text-sm text-silver-muted">تسجيل دخول لوحة التحكم</p>
          </div>
        </div>

        <LoginForm isConfigured={isSupabaseConfigured()} />

        <div className="text-center">
          <Link href="/" className="text-xs text-silver-muted hover:text-neon-cyan">
            العودة إلى المتجر
          </Link>
        </div>
      </div>
    </div>
  );
}
