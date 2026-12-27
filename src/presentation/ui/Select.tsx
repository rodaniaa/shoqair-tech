import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/presentation/lib/cn';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, id, children, ...props }, ref) => (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-silver">
          {label}
        </label>
      ) : null}
      <select
        ref={ref}
        id={id}
        className={cn(
          'h-11 w-full rounded-xl border border-obsidian-border bg-obsidian-elevated px-3.5 text-sm text-silver transition focus:border-neon focus:outline-none focus:ring-2 focus:ring-neon/25',
          error && 'border-red-500/70',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  )
);

Select.displayName = 'Select';
