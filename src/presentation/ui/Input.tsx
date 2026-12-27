import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/presentation/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-silver">
          {label}
        </label>
      ) : null}
      <input
        ref={ref}
        id={id}
        className={cn(
          'h-11 w-full rounded-xl border border-obsidian-border bg-obsidian-elevated px-3.5 text-sm text-silver placeholder:text-silver-dim transition focus:border-neon focus:outline-none focus:ring-2 focus:ring-neon/25',
          error && 'border-red-500/70 focus:border-red-500 focus:ring-red-500/25',
          className
        )}
        {...props}
      />
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  )
);

Input.displayName = 'Input';
