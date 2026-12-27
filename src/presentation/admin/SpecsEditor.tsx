'use client';

import type { ProductSpec } from '@/domain/types/catalog';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/presentation/ui/Button';

interface SpecsEditorProps {
  specs: ProductSpec[];
  onChange: (next: ProductSpec[]) => void;
}

export function SpecsEditor({ specs, onChange }: SpecsEditorProps) {
  function updateItem(index: number, key: 'label' | 'value', value: string) {
    const next = specs.map((item, idx) => (idx === index ? { ...item, [key]: value } : item));
    onChange(next);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-obsidian-border bg-obsidian-elevated/50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-silver">المواصفات الفنية (اختياري)</span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...specs, { label: '', value: '' }])}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          إضافة مواصفة
        </Button>
      </div>

      {specs.length === 0 ? (
        <p className="text-xs text-silver-dim">أضف مواصفات مثل المساحة، الرام، الضمان، المقاس...</p>
      ) : (
        <div className="space-y-2">
          {specs.map((spec, idx) => (
            <div key={idx} className="grid grid-cols-12 items-center gap-2">
              <input
                type="text"
                value={spec.label}
                onChange={(e) => updateItem(idx, 'label', e.target.value)}
                placeholder="الاسم (مثل: المساحة)"
                className="col-span-5 h-9 rounded-lg border border-obsidian-border bg-obsidian px-3 text-xs text-silver focus:border-neon focus:outline-none"
              />
              <input
                type="text"
                value={spec.value}
                onChange={(e) => updateItem(idx, 'value', e.target.value)}
                placeholder="القيمة (مثل: 256 جيجا)"
                className="col-span-6 h-9 rounded-lg border border-obsidian-border bg-obsidian px-3 text-xs text-silver focus:border-neon focus:outline-none"
              />
              <button
                type="button"
                aria-label="حذف المواصفة"
                onClick={() => onChange(specs.filter((_, i) => i !== idx))}
                className="col-span-1 flex h-9 items-center justify-center rounded-lg text-red-400 hover:bg-red-500/15"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
