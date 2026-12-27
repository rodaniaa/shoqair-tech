import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#05070D',
          card: '#0B1020',
          elevated: '#10172A',
          border: '#1E293B',
        },
        gold: {
          DEFAULT: '#F5B301',
          light: '#FFD24C',
          dark: '#C78B00',
        },
        neon: {
          DEFAULT: '#0099FF',
          cyan: '#00D4FF',
          deep: '#0055AA',
        },
        silver: {
          DEFAULT: '#F8FAFC',
          muted: '#94A3B8',
          dim: '#64748B',
        },
      },
      fontFamily: {
        cairo: ['var(--font-cairo)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 0 24px rgba(245, 179, 1, 0.25)',
        'neon-glow': '0 0 24px rgba(0, 153, 255, 0.28)',
        card: '0 8px 30px rgba(0, 0, 0, 0.45)',
      },
      backgroundImage: {
        'gold-metallic': 'linear-gradient(135deg, #FFD24C 0%, #F5B301 50%, #C78B00 100%)',
        'neon-border': 'linear-gradient(135deg, #00D4FF 0%, #0099FF 45%, #F5B301 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
