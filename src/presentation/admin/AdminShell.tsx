'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/infrastructure/supabase/client';
import { cn } from '@/presentation/lib/cn';

const NAV_ITEMS = [
  { href: '/admin', label: 'نظرة عامة', icon: LayoutDashboard },
  { href: '/admin/products', label: 'المنتجات والعروض', icon: Package },
  { href: '/admin/categories', label: 'الأقسام الرئيسية والفرعية', icon: FolderTree },
  { href: '/admin/banners', label: 'البنرات المتحركة', icon: ImageIcon },
  { href: '/admin/settings', label: 'إعدادات المتجر والواتساب', icon: Settings },
];

export function AdminShell({
  children,
  adminEmail,
}: {
  children: React.ReactNode;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-obsidian">
      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-40 flex w-72 flex-col border-l border-obsidian-border bg-obsidian-card transition-transform lg:static lg:translate-x-0',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex h-[74px] items-center justify-between border-b border-obsidian-border px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-gold/60">
              <Image src="/brand/logo.jpg" alt="شقوير تيك" fill sizes="40px" className="object-cover" />
            </div>
            <div>
              <p className="gold-text text-sm font-extrabold">شقوير تيك</p>
              <p className="text-[11px] text-silver-muted">لوحة الإدارة</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-silver-muted lg:hidden"
            aria-label="إغلاق القائمة"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition',
                  active
                    ? 'bg-gold/15 text-gold-light border border-gold/35'
                    : 'text-silver-muted hover:bg-white/5 hover:text-silver'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-obsidian-border p-4">
          <p className="truncate text-xs text-silver-dim" dir="ltr">
            {adminEmail}
          </p>
          <Link
            href="/"
            target="_blank"
            className="flex h-9 items-center justify-center gap-2 rounded-xl border border-obsidian-border text-xs font-semibold text-silver hover:border-neon/60"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            عرض المتجر
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-semibold text-red-300 hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[64px] items-center justify-between border-b border-obsidian-border bg-obsidian-card/60 px-4 lg:hidden">
          <span className="gold-text text-sm font-extrabold">إدارة شقوير تيك</span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-obsidian-border p-2 text-silver"
            aria-label="فتح القائمة"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
