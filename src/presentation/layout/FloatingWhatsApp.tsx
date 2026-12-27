'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { buildGeneralWhatsAppUrl } from '@/domain/services/whatsapp';

interface FloatingWhatsAppProps {
  phone: string;
  storeName: string;
}

const INITIAL_DELAY_MS = 2000;
const VISIBLE_DURATION_MS = 3000;
const REPEAT_INTERVAL_MS = 60000;

export function FloatingWhatsApp({ phone, storeName }: FloatingWhatsAppProps) {
  const url = buildGeneralWhatsAppUrl(phone, storeName);
  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const triggerBubble = () => {
      setShowBubble(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setShowBubble(false), VISIBLE_DURATION_MS);
    };

    const initialTimer = setTimeout(triggerBubble, INITIAL_DELAY_MS);
    const interval = setInterval(triggerBubble, REPEAT_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimer);
      if (hideTimer) clearTimeout(hideTimer);
      clearInterval(interval);
    };
  }, []);

  return (
    <div dir="ltr" className="fixed bottom-5 left-5 z-40 flex items-center gap-2.5">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="استفسر عبر واتساب"
        dir="rtl"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-[#052e16] shadow-[0_8px_30px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:brightness-110 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-3 sm:text-sm sm:font-bold"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">استفسر عبر واتساب</span>
      </a>

      <AnimatePresence>
        {showBubble ? (
          <motion.a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, x: -10, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -8, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            className="relative whitespace-nowrap rounded-full border border-gold/50 bg-obsidian-card/95 px-3.5 py-2 text-xs font-bold text-gold-light shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md transition hover:border-gold hover:text-white"
          >
            <span dir="rtl">تواصل معنا</span>
            <span
              aria-hidden="true"
              className="absolute -left-1.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b border-l border-gold/50 bg-obsidian-card"
            />
          </motion.a>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
