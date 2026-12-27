import Link from 'next/link';
import { AlertTriangle, FolderTree, Package, Percent, Plus } from 'lucide-react';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getDashboardStatsUseCase } from '@/application/use-cases/productUseCases';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'لوحة التحكم' };

export default async function AdminDashboardPage() {
  const repos = await getServerRepositories();
  const categories = await repos.categories.listAll(true);
  const stats = await getDashboardStatsUseCase(repos.products, categories.length);

  const cards = [
    { label: 'إجمالي المنتجات', value: stats.totalProducts, icon: Package, color: 'text-neon-cyan border-neon/35 bg-neon/10' },
    { label: 'الأقسام الرئيسية والفرعية', value: stats.totalCategories, icon: FolderTree, color: 'text-silver border-white/15 bg-white/5' },
    { label: 'العروض الفعّالة', value: stats.activeOffers, icon: Percent, color: 'text-gold-light border-gold/40 bg-gold/10' },
    { label: 'نفذت الكمية', value: stats.outOfStock, icon: AlertTriangle, color: 'text-red-300 border-red-500/40 bg-red-500/10' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-silver">نظرة عامة</h1>
          <p className="text-sm text-silver-muted">ملخص سريع لمنتجات وعروض شقوير تيك</p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold-metallic px-5 text-sm font-bold text-obsidian shadow-gold-glow"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          إدارة المنتجات والعروض
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-obsidian-border bg-obsidian-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-silver-muted">{label}</p>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${color}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-4 text-3xl font-extrabold text-silver">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/categories"
          className="neon-ring-hover rounded-2xl border border-obsidian-border bg-obsidian-card p-6"
        >
          <h2 className="text-lg font-bold text-gold-light">إدارة الأقسام الرئيسية والفرعية</h2>
          <p className="mt-1 text-sm text-silver-muted">إضافة وتعديل وحذف الأقسام مثل موبايلات، كاسيتات، إكسسوارات وأقسامها الفرعية.</p>
        </Link>
        <Link
          href="/admin/settings"
          className="neon-ring-hover rounded-2xl border border-obsidian-border bg-obsidian-card p-6"
        >
          <h2 className="text-lg font-bold text-neon-cyan">إعدادات الواتساب وبيانات الفرع</h2>
          <p className="mt-1 text-sm text-silver-muted">تحديث رقم الواتساب الذي يستقبل استفسارات العملاء ومواعيد العمل والعنوان.</p>
        </Link>
      </div>
    </div>
  );
}
