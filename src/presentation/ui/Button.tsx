import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/presentation/lib/cn';

type ButtonVariant = 'gold' | 'neon' | 'ghost' | 'danger' | 'outline' | 'whatsapp';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  gold: 'bg-gold-metallic text-obsidian font-bold shadow-gold-glow hover:brightness-110',
  neon: 'bg-neon text-white font-semibold shadow-neon-glow hover:bg-neon-cyan',
  outline:
    'border border-obsidian-border bg-obsidian-card/70 text-silver hover:border-neon/60 hover:text-white',
  ghost: 'text-silver-muted hover:bg-white/5 hover:text-white',
  danger: 'border border-red-500/40 bg-red-500/15 text-red-300 hover:bg-red-500/25',
  whatsapp: 'bg-[#25D366] text-[#052e16] font-bold hover:brightness-110',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-lg',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-12 px-6 text-base rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'gold', size = 'md', loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  )
);

Button.displayName = 'Button';
