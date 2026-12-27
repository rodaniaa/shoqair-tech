import Link from 'next/link';
import Image from 'next/image';
import { Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { CategoryTree } from '@/domain/entities/category';
import type { StoreSettings } from '@/domain/entities/storeSettings';
import { buildGeneralWhatsAppUrl } from '@/domain/services/whatsapp';

interface FooterProps {
  categories: CategoryTree[];
  settings: StoreSettings;
}

export function Footer({ categories, settings }: FooterProps) {
  const whatsappUrl = buildGeneralWhatsAppUrl(settings.whatsappNumber, settings.storeName);

  return (
    <footer className="mt-20 border-t border-white/10 bg-[#04060B]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-full border border-gold/60 shadow-gold-glow">
              <Image src="/brand/logo.jpg" alt={settings.storeName} fill sizes="56px" className="object-cover" />
            </div>
            <div>
              <p className="gold-text text-xl font-extrabold">{settings.storeName}</p>
              <p className="text-xs text-silver-muted">{settings.tagline}</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3 py-1.5 text-xs font-semibold text-neon-cyan">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            جودة مضمونة
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold text-gold-light">الأقسام الرئيسية</h3>
          <ul className="space-y-2.5 text-sm text-silver-muted">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/categories/${encodeURIComponent(cat.slug)}`}
                  className="transition hover:text-neon-cyan"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/offers" className="text-gold-light transition hover:underline">
                جميع العروض والخصومات
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm text-silver-muted">
          <h3 className="mb-4 text-sm font-bold text-gold-light">التواصل والمواعيد</h3>
          {settings.phoneNumber ? (
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-neon-cyan" aria-hidden="true" />
              <span dir="ltr">{settings.phoneNumber}</span>
            </p>
          ) : null}
          {settings.address ? (
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-neon-cyan" aria-hidden="true" />
              <span>{settings.address}</span>
            </p>
          ) : null}
          {settings.workingHours ? (
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-neon-cyan" aria-hidden="true" />
              <span>{settings.workingHours}</span>
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-[#052e16] transition hover:brightness-110"
            >
              تواصل عبر واتساب
            </a>
            <Link
              href="/admin"
              className="rounded-xl border border-white/10 px-4 py-2 text-xs text-silver-muted transition hover:border-neon/50 hover:text-white"
            >
              لوحة التحكم
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 py-4 text-center text-xs text-silver-dim">
        جميع الحقوق محفوظة لمتجر {settings.storeName} — {new Date().getFullYear()}
      </div>
    </footer>
  );
}
