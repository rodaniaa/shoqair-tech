'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, Percent, ShieldCheck, X } from 'lucide-react';
import type { CategoryTree } from '@/domain/entities/category';
import { CategoryIcon } from '@/presentation/lib/categoryIcon';
import { SearchInputForm } from '@/presentation/layout/SearchInputForm';

interface HeaderProps {
  categories: CategoryTree[];
  storeName: string;
}

export function Header({ categories, storeName }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-full border border-gold/60 shadow-gold-glow">
            <Image
              src="/brand/logo.jpg"
              alt={storeName}
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="gold-text block text-lg font-extrabold">{storeName}</span>
            <span className="block text-[11px] text-silver-muted">موبايلات • كاسيتات • إكسسوارات</span>
          </div>
        </Link>

        <SearchInputForm className="hidden max-w-md flex-1 md:flex" />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${encodeURIComponent(cat.slug)}`}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-silver transition hover:bg-white/5 hover:text-neon-cyan"
            >
              <CategoryIcon name={cat.iconName} className="h-4 w-4 text-neon-cyan" />
              {cat.name}
            </Link>
          ))}
          <Link
            href="/offers"
            className="flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/15 px-3.5 py-2 text-sm font-bold text-gold-light transition hover:bg-gold hover:text-obsidian"
          >
            <Percent className="h-4 w-4" aria-hidden="true" />
            العروض
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="القائمة"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-obsidian-border text-silver lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-white/10 bg-obsidian-card px-4 py-4 lg:hidden">
          <SearchInputForm className="mb-4 md:hidden" />
          <div className="grid gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${encodeURIComponent(cat.slug)}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-obsidian-border bg-obsidian-elevated px-3.5 py-2.5 text-sm font-semibold text-silver"
              >
                <CategoryIcon name={cat.iconName} className="h-4 w-4 text-neon-cyan" />
                {cat.name}
              </Link>
            ))}
            <Link
              href="/offers"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-gold-metallic px-3.5 py-2.5 text-sm font-bold text-obsidian"
            >
              <Percent className="h-4 w-4" aria-hidden="true" />
              أقوى العروض
            </Link>
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-xs text-silver-muted"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              لوحة التحكم
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
