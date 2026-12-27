'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Percent, ShieldCheck } from 'lucide-react';
import type { Banner } from '@/domain/entities/banner';
import { safeInternalHref } from '@/domain/services/slug';

interface HeroSliderProps {
  banners: Banner[];
  storeName: string;
}

export function HeroSlider({ banners, storeName }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const active = banners.length > 0 ? banners : null;

  useEffect(() => {
    if (!active || active.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % active.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [active]);

  const current = active ? active[index % active.length] : null;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-gold/25 bg-obsidian-card shadow-card">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(0,153,255,0.22),transparent_48%),radial-gradient(circle_at_85%_30%,rgba(245,179,1,0.18),transparent_45%)]" />
      <div className="relative grid items-center gap-8 px-6 py-10 sm:px-10 md:grid-cols-12 md:py-14">
        <div className="space-y-5 md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3.5 py-1.5 text-xs font-bold text-neon-cyan">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            جودة مضمونة • أحدث إصدارات التكنولوجيا
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current?.id ?? 'default'}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="space-y-3"
            >
              <h1 className="text-3xl font-extrabold leading-snug text-silver sm:text-5xl">
                <span className="gold-text">{storeName}</span>
                <span className="mt-2 block text-2xl font-bold text-white sm:text-4xl">
                  {current?.title ?? 'كل جديد في عالم التكنولوجيا'}
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-silver-muted sm:text-base">
                {current?.subtitle ??
                  'موبايلات أصلية، كاسيتات وشاشات أندرويد للسيارات، وإكسسوارات مختارة بأفضل الأسعار وعروض قبل وبعد.'}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={safeInternalHref(current?.ctaHref ?? '/offers')}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold-metallic px-6 text-sm font-extrabold text-obsidian shadow-gold-glow transition hover:brightness-110"
            >
              <Percent className="h-4 w-4" aria-hidden="true" />
              {current?.ctaLabel ?? 'تصفح أقوى العروض'}
            </Link>
            <Link
              href="/categories/mobiles"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-neon/40 bg-neon/10 px-6 text-sm font-bold text-neon-cyan transition hover:bg-neon hover:text-white"
            >
              تصفح الأقسام
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center md:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-full border-2 border-gold/60 p-1 shadow-[0_0_50px_rgba(245,179,1,0.28),0_0_90px_rgba(0,153,255,0.22)]">
            <Image
              src={current?.imageUrl || '/brand/logo.jpg'}
              alt={current?.title || storeName}
              fill
              sizes="(max-width: 768px) 320px, 360px"
              className="rounded-full object-cover"
              priority
            />
          </div>
        </div>
      </div>

      {active && active.length > 1 ? (
        <div className="absolute bottom-4 left-6 flex items-center gap-2">
          <button
            type="button"
            aria-label="السابق"
            onClick={() => setIndex((p) => (p - 1 + active.length) % active.length)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white hover:border-gold"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="التالي"
            onClick={() => setIndex((p) => (p + 1) % active.length)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white hover:border-gold"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
