import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { AppLang, LANG_OPTIONS } from '../i18n/translations';

interface LanguageSwitcherProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dark',
  className = '',
}) => {
  const { lang, setLang, t } = useLanguage();
  const { darkMode } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number }>({
    top: 0,
    right: 16,
  });

  const currentOption =
    LANG_OPTIONS.find((opt) => opt.code === lang) ?? LANG_OPTIONS[0];

  const updatePosition = () => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 8,
      right: Math.max(12, window.innerWidth - rect.right),
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleSelect = (code: AppLang) => {
    setLang(code);
    setOpen(false);
  };

  const triggerClass =
    variant === 'dark'
      ? 'anystop-lang-btn inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/12 font-semibold text-white backdrop-blur-md transition hover:bg-white/20 cursor-pointer shrink-0 whitespace-nowrap'
      : 'anystop-lang-btn inline-flex items-center gap-1 rounded-full border border-[#24163D]/15 bg-white/95 font-semibold text-[#24163D] shadow-sm transition hover:bg-[#FAF7F2] cursor-pointer shrink-0 whitespace-nowrap';

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={triggerClass}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('lang.switchLabel')}
        title={t('lang.switchLabel')}
        style={{
          color: variant === 'dark' ? '#FFFFFF' : '#24163D',
          height: '30px',
          minHeight: '30px',
          padding: '0 9px',
          fontSize: '12px',
          lineHeight: 1,
        }}
      >
        <Globe className="w-3 h-3 shrink-0 opacity-90" aria-hidden="true" />
        <span>{currentOption.shortLabel}</span>
        <ChevronDown
          className={`w-3 h-3 shrink-0 opacity-75 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={t('lang.switchLabel')}
            style={{ top: `${menuPos.top}px`, right: `${menuPos.right}px` }}
            className={`fixed w-48 rounded-2xl p-1.5 shadow-2xl z-[9999] border ${
              darkMode
                ? 'border-white/15 bg-[#1E1938] text-[#F6F1FF]'
                : 'border-[#24163D]/12 bg-white text-[#24163D]'
            }`}
          >
            {LANG_OPTIONS.map((opt) => {
              const active = opt.code === lang;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => handleSelect(opt.code)}
                  style={{ color: active ? '#FFFFFF' : darkMode ? '#F6F1FF' : '#24163D' }}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition cursor-pointer ${
                    active
                      ? darkMode
                        ? 'bg-[#FF5A4E] text-white'
                        : 'bg-[#24163D] text-white'
                      : darkMode
                      ? 'text-[#F6F1FF] hover:bg-white/10'
                      : 'text-[#24163D] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-5 rounded-md text-[11px] font-bold ${
                        active
                          ? 'bg-white/20 text-white'
                          : darkMode
                          ? 'bg-white/10 text-[#EAE4FF]'
                          : 'bg-[#24163D]/8 text-[#24163D]'
                      }`}
                    >
                      {opt.shortLabel}
                    </span>
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {active && (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};
