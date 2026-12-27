'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

interface SearchInputFormProps {
  initialQuery?: string;
  className?: string;
}

export function SearchInputForm({ initialQuery = '', className = '' }: SearchInputFormProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="ابحث عن موبايل، كاسيت، سماعة..."
        aria-label="بحث عن منتج"
        className="h-10 w-full rounded-xl border border-obsidian-border bg-obsidian-elevated pl-11 pr-4 text-sm text-silver placeholder:text-silver-dim transition focus:border-neon focus:outline-none focus:ring-2 focus:ring-neon/25"
      />
      <button
        type="submit"
        aria-label="تنفيذ البحث"
        className="absolute left-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-gold/15 text-gold-light transition hover:bg-gold hover:text-obsidian"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
