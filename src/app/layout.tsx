import type { Metadata } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'شقوير تيك | موبايلات • كاسيتات • إكسسوارات',
    template: '%s | شقوير تيك',
  },
  description:
    'كل جديد في عالم التكنولوجيا — موبايلات أصلية، كاسيتات وشاشات سيارات، وإكسسوارات بجودة مضمونة وأفضل العروض.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-cairo text-silver antialiased">{children}</body>
    </html>
  );
}
