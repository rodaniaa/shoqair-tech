import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getCategoryTreeUseCase } from '@/application/use-cases/categoryUseCases';
import { Header } from '@/presentation/layout/Header';
import { Footer } from '@/presentation/layout/Footer';
import { FloatingWhatsApp } from '@/presentation/layout/FloatingWhatsApp';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const repos = await getServerRepositories();
  const [categories, settings] = await Promise.all([
    getCategoryTreeUseCase(repos.categories),
    repos.settings.get(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      {repos.isDemoMode ? (
        <div className="border-b border-gold/30 bg-gold/10 px-4 py-1.5 text-center text-xs font-medium text-gold-light">
          وضع المعاينة المبدئية — اربط مشروع Supabase في ملف <code className="font-mono">.env.local</code> لتفعيل لوحة التحكم وحفظ المنتجات والصور
        </div>
      ) : null}
      <Header categories={categories} storeName={settings.storeName} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <Footer categories={categories} settings={settings} />
      <FloatingWhatsApp phone={settings.whatsappNumber} storeName={settings.storeName} />
    </div>
  );
}
