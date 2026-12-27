import { MessageCircle, ShieldCheck, Sparkles, Tag } from 'lucide-react';

const ITEMS = [
  { icon: ShieldCheck, title: 'جودة مضمونة', subtitle: 'منتجات مختارة بعناية وضمان حقيقي' },
  { icon: Tag, title: 'عروض قبل وبعد', subtitle: 'خصومات واضحة وشفافة يومياً' },
  { icon: Sparkles, title: 'أحدث الموديلات', subtitle: 'موبايلات وكاسيتات وإكسسوارات حديثة' },
  { icon: MessageCircle, title: 'تواصل فوري', subtitle: 'استفسر مباشرة عبر واتساب' },
];

export function TrustBar() {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {ITEMS.map(({ icon: Icon, title, subtitle }) => (
        <div
          key={title}
          className="glass-surface flex items-center gap-3 rounded-2xl p-4"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold-light">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-silver">{title}</p>
            <p className="truncate text-xs text-silver-muted">{subtitle}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
