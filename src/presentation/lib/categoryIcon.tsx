import {
  Disc3,
  Headphones,
  LayoutGrid,
  Monitor,
  Radio,
  ShieldCheck,
  Smartphone,
  Speaker,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Smartphone,
  Disc3,
  Headphones,
  Monitor,
  Radio,
  Speaker,
  Zap,
  ShieldCheck,
  LayoutGrid,
};

export const AVAILABLE_CATEGORY_ICONS = Object.keys(ICON_MAP);

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}
