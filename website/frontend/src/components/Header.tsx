import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Radio, PhoneCall, Sunrise, Sun, Sunset, MoonStar, ChevronRight, Mail, X } from 'lucide-react';
import { AnyStopLogo } from './AnyStopLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';

interface HeaderProps {
  darkMode?: boolean;
  onToggleDarkMode?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenInquiries: () => void;
  onOpenSpottedFeed: () => void;
  spottedCount: number;
  currentUser?: { name: string; isGuest?: boolean; avatarUrl?: string } | null;
  onNavigateLanding?: () => void;
  onNavigateLogin?: () => void;
  onNavigateProfile?: () => void;
  onNavigateContact?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenInquiries,
  onOpenSpottedFeed,
  spottedCount,
  currentUser,
  onNavigateLanding,
  onNavigateLogin,
  onNavigateProfile,
  onNavigateContact
}) => {
  const { t } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isInquiriesActive = location.pathname.startsWith('/inquiries') || location.pathname.startsWith('/helplines');
  const isSpottedActive = location.pathname.startsWith('/spotted') || location.pathname.startsWith('/live');
  const isProfileActive = location.pathname.startsWith('/profile') || location.pathname.startsWith('/account');

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleMobileAction = (action?: () => void) => {
    setMobileMenuOpen(false);
    action?.();
  };
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return { key: 'greeting.morning' as const, Icon: Sunrise, iconClass: 'text-amber-300' };
    }
    if (hour >= 12 && hour < 17) {
      return { key: 'greeting.afternoon' as const, Icon: Sun, iconClass: 'text-amber-300' };
    }
    if (hour >= 17 && hour < 22) {
      return { key: 'greeting.evening' as const, Icon: Sunset, iconClass: 'text-orange-300' };
    }
    return { key: 'greeting.night' as const, Icon: MoonStar, iconClass: 'text-indigo-200' };
  };

  const greeting = getGreeting();
  const GreetingIcon = greeting.Icon;

  const getFirstName = (name?: string, isGuest?: boolean) => {
    if (isGuest || !name) return 'Traveller';
    const trimmed = name.trim();
    const first = trimmed.split(/\s+/)[0];
    return first || 'Traveller';
  };

  return (
    <header className="hero">
      <div className="wrap">
        <div className="top">
          <div
            className={`logo shrink-0 ${onNavigateLanding ? 'cursor-pointer' : 'cursor-default'}`}
            onClick={() => {
              if (onNavigateLanding) {
                onNavigateLanding();
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            title={onNavigateLanding ? 'Return to AnyStop Home' : 'AnyStop'}
          >
            <AnyStopLogo variant="navbar" animated={true} />
          </div>

          {/* Desktop Actions (md and up) */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {/* Inquiry button */}
            <button
              onClick={onOpenInquiries}
              className={`tbtn shrink-0 ${isInquiriesActive ? 'is-active' : ''}`}
              title={t('header.inquiriesTitle')}
              aria-label={t('header.inquiriesTitle')}
            >
              <PhoneCall style={{ width: '16px', height: '16px', color: 'var(--sun)' }} />
              <span>{t('nav.inquiries')}</span>
            </button>

            {/* Spotted button */}
            <button
              onClick={onOpenSpottedFeed}
              className={`tbtn shrink-0 ${isSpottedActive ? 'is-active' : ''}`}
              title={t('header.spottedTitle')}
              aria-label={t('header.spottedTitle')}
            >
              <Radio style={{ width: '15.5px', height: '15.5px', color: 'var(--teal)' }} />
              <span className="text-[14.5px] font-semibold">{t('nav.spotted')}</span>
              {spottedCount > 0 && (
                <span
                  style={{
                    background: 'var(--coral)',
                    color: '#fff',
                    borderRadius: '99px',
                    padding: '0 6px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    lineHeight: '16px'
                  }}
                >
                  {spottedCount}
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <LanguageSwitcher variant="dark" />

            {/* User Profile Button */}
            {(onNavigateProfile || onNavigateLogin) && (
              <button
                onClick={onNavigateProfile || onNavigateLogin}
                className={`tbtn shrink-0 ${isProfileActive ? 'is-active' : ''}`}
                title={t('header.profileTitle')}
                aria-label={t('header.profileTitle')}
              >
                {currentUser?.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-6 h-6 rounded-full object-cover shrink-0 ring-1 ring-white/60"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[var(--coral)] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <span className="text-[14.5px] font-semibold max-w-[115px] truncate">
                  {currentUser?.isGuest ? t('nav.guest') : currentUser?.name || t('nav.traveller')}
                </span>
              </button>
            )}
          </div>

          {/* Mobile Actions: Language Switcher + Animated 3-Line Menu Trigger */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <LanguageSwitcher variant="dark" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`tbtn mobile-menu-trigger shrink-0 relative ${mobileMenuOpen ? 'is-open' : ''}`}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-header-menu"
              aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            >
              <span className="mobile-hamburger-box" aria-hidden="true">
                <span className="mobile-hamburger-line line-top" />
                <span className="mobile-hamburger-line line-mid" />
                <span className="mobile-hamburger-line line-bot" />
              </span>
              {!mobileMenuOpen && spottedCount > 0 && (
                <span
                  aria-hidden="true"
                  className="mobile-trigger-dot"
                />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer (portaled to body for clean full-screen backdrop & smooth transitions) */}
        {typeof document !== 'undefined' &&
          createPortal(
            <div
              className={`md:hidden mobile-drawer-overlay ${mobileMenuOpen ? 'is-open' : ''}`}
              role="presentation"
              aria-hidden={!mobileMenuOpen}
            >
              <div
                className="mobile-drawer-backdrop"
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
              />
              <nav
                id="mobile-header-menu"
                aria-label={t('nav.openMenu')}
                className="mobile-drawer-panel rounded-2xl border border-[#24163D]/12 dark:border-white/15 bg-white dark:bg-[#1E1938] text-[#231F3D] dark:text-[#F6F1FF] shadow-2xl p-2 space-y-1"
              >
                <div className="flex items-center justify-between px-3 py-1.5 mb-0.5 border-b border-[#EBDDD0]/70 dark:border-white/10">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6585] dark:text-[#A9A2C8]">
                    AnyStop
                  </span>
                  <button
                    type="button"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label={t('nav.closeMenu')}
                    className="p-1.5 rounded-lg text-[#6B6585] dark:text-[#A9A2C8] hover:text-[#231F3D] dark:hover:text-white hover:bg-[#FAF4ED] dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Inquiries */}
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  style={{ ['--item-i' as any]: 0 }}
                  onClick={() => handleMobileAction(onOpenInquiries)}
                  className={`mobile-drawer-item w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left font-semibold text-sm transition-colors cursor-pointer ${isInquiriesActive ? 'bg-[#FFF3F1] dark:bg-white/15 ring-1 ring-[#FF5A4E]/35 text-[#E8433A] dark:text-amber-300' : 'hover:bg-[#FAF4ED] dark:hover:bg-white/10'}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <PhoneCall className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="truncate">{t('nav.inquiries')}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-45 shrink-0" aria-hidden="true" />
                </button>

                {/* Spotted */}
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  style={{ ['--item-i' as any]: 1 }}
                  onClick={() => handleMobileAction(onOpenSpottedFeed)}
                  className={`mobile-drawer-item w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left font-semibold text-sm transition-colors cursor-pointer ${isSpottedActive ? 'bg-[#FFF3F1] dark:bg-white/15 ring-1 ring-[#FF5A4E]/35 text-[#E8433A] dark:text-amber-300' : 'hover:bg-[#FAF4ED] dark:hover:bg-white/10'}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#0B8F82]/15 text-[#0B8F82] dark:text-[#4DE0CF] flex items-center justify-center shrink-0">
                      <Radio className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="truncate">{t('nav.spotted')}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {spottedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--coral)] text-white text-[11px] font-bold leading-4">
                        {spottedCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 opacity-45 shrink-0" aria-hidden="true" />
                  </span>
                </button>

                {/* Profile */}
                {(onNavigateProfile || onNavigateLogin) && (
                  <button
                    type="button"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    style={{ ['--item-i' as any]: 2 }}
                    onClick={() => handleMobileAction(onNavigateProfile || onNavigateLogin)}
                    className={`mobile-drawer-item w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left font-semibold text-sm transition-colors cursor-pointer ${isProfileActive ? 'bg-[#FFF3F1] dark:bg-white/15 ring-1 ring-[#FF5A4E]/35 text-[#E8433A] dark:text-amber-300' : 'hover:bg-[#FAF4ED] dark:hover:bg-white/10'}`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      {currentUser?.avatarUrl ? (
                        <img
                          src={currentUser.avatarUrl}
                          alt={currentUser.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0 ring-1 ring-[#24163D]/15 dark:ring-white/20"
                        />
                      ) : (
                        <span className="w-8 h-8 rounded-lg bg-[var(--coral)] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                        </span>
                      )}
                      <span className="truncate">
                        {currentUser?.isGuest ? t('nav.guest') : currentUser?.name || t('nav.traveller')}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 opacity-45 shrink-0" aria-hidden="true" />
                  </button>
                )}

                <div className="my-1 border-t border-[#EBDDD0] dark:border-white/10" aria-hidden="true" />

                {/* Contact Us */}
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  style={{ ['--item-i' as any]: 3 }}
                  onClick={() =>
                    handleMobileAction(
                      onNavigateContact || (() => window.location.assign('/contact'))
                    )
                  }
                  className="mobile-drawer-item w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left font-semibold text-sm hover:bg-[#FAF4ED] dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#231F3D]/10 dark:bg-white/10 text-[#231F3D] dark:text-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="truncate">{t('landing.footerContact')}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-45 shrink-0" aria-hidden="true" />
                </button>
              </nav>
            </div>,
            document.body
          )}

        {/* Dynamic User Greeting */}
        {currentUser && (
          <div className="user-hero-greeting" role="status" aria-live="polite">
            <div
              className={`greeting-pill ${onNavigateProfile ? 'cursor-pointer' : ''}`}
              onClick={onNavigateProfile}
              title={onNavigateProfile ? t('header.profileTitle') : undefined}
            >
              <span className="greeting-time-badge" aria-hidden="true">
                <GreetingIcon className={`w-3.5 h-3.5 ${greeting.iconClass}`} strokeWidth={2.2} />
              </span>
              <span className="greeting-content">
                <span className="greeting-salutation">{t(greeting.key)},</span>{' '}
                <strong className="greeting-name">
                  {currentUser.isGuest ? t('nav.guest') : getFirstName(currentUser.name, currentUser.isGuest)}
                </strong>
              </span>
              {onNavigateProfile && (
                <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" aria-hidden="true" />
              )}
            </div>
          </div>
        )}

        <h1>{t('header.heroTitle')}</h1>
        <p>{t('header.heroSubtitle')}</p>
      </div>

      {/* Animated road path with bus animation */}
      <svg className="path" viewBox="0 0 620 120" aria-hidden="true">
        <defs>
          <linearGradient id="anyStopRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B5B" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FF8A7A" stopOpacity="1" />
            <stop offset="100%" stopColor="#FFB020" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {/* Soft track glow underneath */}
        <path
          d="M16 94 C136 20 236 108 326 60 S512 18 604 48"
          fill="none"
          stroke="rgba(255, 138, 122, 0.2)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          className="r"
          d="M16 94 C136 20 236 108 326 60 S512 18 604 48"
          fill="none"
          stroke="url(#anyStopRouteGrad)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <g fill="#fff">
          <circle cx="16" cy="94" r="6.5" opacity="0.95" />
          <circle cx="326" cy="60" r="6" opacity="0.95" />
          <circle cx="604" cy="48" r="6.5" opacity="0.95" />
        </g>
        <circle r="17" fill="#FFB020" opacity="0.22">
          <animateMotion
            dur="5s"
            repeatCount="indefinite"
            path="M16 94 C136 20 236 108 326 60 S512 18 604 48"
          />
        </circle>
        <circle r="9.5" fill="#FFB020">
          <animateMotion
            dur="5s"
            repeatCount="indefinite"
            path="M16 94 C136 20 236 108 326 60 S512 18 604 48"
          />
        </circle>
      </svg>
    </header>
  );
};
