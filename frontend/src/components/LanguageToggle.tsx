import React from 'react';
import { Globe, Check, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface LanguageToggleProps {
  variant?: 'navbar' | 'banner' | 'floating' | 'button' | 'pill';
  className?: string;
  showLabel?: boolean;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  variant = 'navbar',
  className = '',
  showLabel = true,
}) => {
  const { language, setLanguage, isTamil, isEnglish } = useLanguage();

  if (variant === 'floating') {
    return (
      <div className={`fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 ${className}`}>
        <div className="bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-elevated border border-slate-200/80 flex items-center gap-1">
          <button
            onClick={() => setLanguage('ta')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              isTamil
                ? 'bg-primary text-white shadow-sm ring-1 ring-primary/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span className="text-sm">🏛️</span>
            <span>தமிழ்</span>
            {isTamil && <Check className="w-3 h-3 text-accent stroke-[3]" />}
          </button>

          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              isEnglish
                ? 'bg-secondary text-white shadow-sm ring-1 ring-secondary/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span className="text-sm">🌐</span>
            <span>English</span>
            {isEnglish && <Check className="w-3 h-3 text-white stroke-[3]" />}
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div className={`inline-flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 p-2 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-subtle w-full sm:w-auto ${className}`}>
        {showLabel && (
          <div className="flex items-center gap-2 px-2 text-xs font-bold text-slate-700">
            <Globe className="w-4 h-4 text-secondary shrink-0" />
            <span>{isTamil ? 'பயிற்சி மொழி தேர்வு:' : 'Choose Examination Medium:'}</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setLanguage('ta')}
            className={`px-2.5 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
              isTamil
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" />
            <span className="truncate">தமிழ் <span className="hidden sm:inline">வழி (Tamil Medium)</span></span>
          </button>

          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
              isEnglish
                ? 'bg-secondary text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-white shrink-0" />
            <span className="truncate">English <span className="hidden sm:inline">Medium</span></span>
          </button>
        </div>
      </div>
    );
  }

  // Default Navbar Segmented Control Pill
  return (
    <div
      className={`inline-flex items-center p-1 rounded-xl bg-slate-100/90 border border-slate-200/80 shadow-2xs shrink-0 ${className}`}
      title={isTamil ? 'ஆங்கிலத்திற்கு மாற கிளிக் செய்க' : 'Click to switch to Tamil medium'}
    >
      <button
        type="button"
        onClick={() => setLanguage('ta')}
        className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-all flex items-center gap-1 ${
          isTamil
            ? 'bg-primary text-white shadow-sm ring-1 ring-primary/20'
            : 'text-slate-600 hover:text-primary hover:bg-white/60'
        }`}
      >
        <span className="text-xs sm:text-[13px]">🏛️</span>
        <span>தமிழ்</span>
      </button>

      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-all flex items-center gap-1 ${
          isEnglish
            ? 'bg-secondary text-white shadow-sm ring-1 ring-secondary/20'
            : 'text-slate-600 hover:text-secondary hover:bg-white/60'
        }`}
      >
        <span className="text-xs sm:text-[13px]">🌐</span>
        <span className="sm:hidden">EN</span>
        <span className="hidden sm:inline">English</span>
      </button>
    </div>
  );
};
