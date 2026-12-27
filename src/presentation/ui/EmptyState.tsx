'use client';

import type { ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-obsidian-border bg-obsidian-card/60 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-neon/30 bg-neon/10 text-neon-cyan">
        <PackageOpen className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-silver">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm text-silver-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
