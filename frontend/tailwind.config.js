/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E1B4B',
          hover: '#14123A',
          light: '#312E81',
        },
        secondary: {
          DEFAULT: '#0D9488',
          hover: '#0F766E',
          light: '#E6FFFB',
        },
        accent: {
          DEFAULT: '#F59E0B',
          hover: '#D97706',
          light: '#FFF7E6',
        },
        // Heritage palette: peacock teal, marigold saffron, kumkum rose, temple indigo
        peacock: { 50: '#ECFEFF', 100: '#CFFAFE', 500: '#06B6D4', 600: '#0891B2', 700: '#0E7490' },
        marigold: { 50: '#FFFBEB', 100: '#FEF3C7', 400: '#FBBF24', 500: '#F59E0B', 600: '#D97706' },
        kumkum: { 50: '#FFF1F2', 100: '#FFE4E6', 500: '#F43F5E', 600: '#E11D48', 700: '#BE123C' },
        background: '#F6F7FB',
        card: '#FFFFFF',
        text: {
          DEFAULT: '#1E293B',
          muted: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
        tamil: ['Noto Sans Tamil', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        '2xs': '0 1px 1px rgba(15, 23, 42, 0.04)',
        'xs': '0 1px 2px rgba(15, 23, 42, 0.06)',
        'subtle': '0 2px 10px rgba(30, 27, 75, 0.05)',
        'premium': '0 10px 30px -5px rgba(30, 27, 75, 0.10)',
        'elevated': '0 20px 40px -10px rgba(30, 27, 75, 0.16)',
        'glow-indigo': '0 10px 30px -8px rgba(79, 70, 229, 0.45)',
        'glow-teal': '0 10px 30px -8px rgba(13, 148, 136, 0.45)',
        'glow-amber': '0 10px 30px -8px rgba(245, 158, 11, 0.45)',
        'glow-rose': '0 10px 30px -8px rgba(244, 63, 94, 0.40)',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'blob': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(24px, -18px) scale(1.08)' },
          '66%': { transform: 'translate(-18px, 14px) scale(0.95)' },
        },
        'shimmer': {
          '0%': { transform: 'translateX(-120%) skewX(-20deg)' },
          '100%': { transform: 'translateX(220%) skewX(-20deg)' },
        },
        'flicker': {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
          '25%': { transform: 'scale(1.12) rotate(-4deg)', opacity: '0.9' },
          '50%': { transform: 'scale(0.96) rotate(3deg)', opacity: '1' },
          '75%': { transform: 'scale(1.08) rotate(-2deg)', opacity: '0.95' },
        },
        'wiggle': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-8deg)' },
          '75%': { transform: 'rotate(8deg)' },
        },
        'grow-x': {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(16, 185, 129, 0.55)' },
          '80%, 100%': { boxShadow: '0 0 0 8px rgba(16, 185, 129, 0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-left': 'slide-in-left 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'float': 'float 5s ease-in-out infinite',
        'blob': 'blob 14s ease-in-out infinite',
        'shimmer': 'shimmer 2.8s ease-in-out infinite',
        'flicker': 'flicker 1.6s ease-in-out infinite',
        'wiggle': 'wiggle 0.4s ease-in-out',
        'grow-x': 'grow-x 1s cubic-bezier(0.22, 1, 0.36, 1) both',
        'gradient-pan': 'gradient-pan 8s ease infinite',
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
