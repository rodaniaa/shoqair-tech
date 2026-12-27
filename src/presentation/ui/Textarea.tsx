import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/presentation/lib/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-silver">
          {label}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={id}
        className={cn(
          'min-h-[100px] w-full rounded-xl border border-obsidian-border bg-obsidian-elevated p-3.5 text-sm text-silver placeholder:text-silver-dim transition focus:border-neon focus:outline-none focus:ring-2 focus:ring-neon/25',
          error && 'border-red-500/70',
          className
        )}
        {...props}
      />
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  )
);

Textarea.displayName = 'Textarea';
