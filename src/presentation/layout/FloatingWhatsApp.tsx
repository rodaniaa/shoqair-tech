'use client';

import { MessageCircle } from 'lucide-react';
import { buildGeneralWhatsAppUrl } from '@/domain/services/whatsapp';

interface FloatingWhatsAppProps {
  phone: string;
  storeName: string;
}

export function FloatingWhatsApp({ phone, storeName }: FloatingWhatsAppProps) {
  const url = buildGeneralWhatsAppUrl(phone, storeName);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="استفسار عبر واتساب"
      className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-[#052e16] shadow-[0_8px_30px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:brightness-110"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">استفسر عبر واتساب</span>
    </a>
  );
}
