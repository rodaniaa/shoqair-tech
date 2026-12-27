import type { HTMLAttributes } from 'react';
import { cn } from '@/presentation/lib/cn';

type BadgeVariant = 'gold' | 'neon' | 'success' | 'danger' | 'neutral';

const STYLES: Record<BadgeVariant, string> = {
  gold: 'border-gold/40 bg-gold/15 text-gold-light',
  neon: 'border-neon/40 bg-neon/15 text-neon-cyan',
  success: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  danger: 'border-red-500/40 bg-red-500/15 text-red-300',
  neutral: 'border-white/10 bg-white/5 text-silver-muted',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        STYLES[variant],
        className
      )}
      {...props}
    />
  );
}
