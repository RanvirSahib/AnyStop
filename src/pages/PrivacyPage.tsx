import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, UserCheck, Database, Sun, Moon, Mail, Copy, Check, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import './PrivacyPage.css';

export const PrivacyPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = t('title.privacy');
  }, [t]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('support.anystop@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const sections = [
    { num: '01', title: t('privacy.sec1Title'), body: t('privacy.sec1Body') },
    { num: '02', title: t('privacy.sec2Title'), body: t('privacy.sec2Body') },
    { num: '03', title: t('privacy.sec3Title'), body: t('privacy.sec3Body') },
    { num: '04', title: t('privacy.sec4Title'), body: t('privacy.sec4Body') },
    { num: '05', title: t('privacy.sec5Title'), body: t('privacy.sec5Body') },
    { num: '06', title: t('privacy.sec6Title'), body: t('privacy.sec6Body') },
    { num: '07', title: t('privacy.sec7Title'), body: t('privacy.sec7Body') },
  ];

  return (
    <div className="privacy-page">
      <header className="hero">
        <div className="wrap">
          <div className="top">
            <div
              className="logo"
              onClick={() => navigate('/buses')}
              title="Go to AnyStop Bus Finder"
            >
              <AnyStopLogo variant="navbar" animated={true} className="privacy-brand-logo" />
            </div>

            <nav className="nl">
              <LanguageSwitcher variant="dark" />
              <button
                type="button"
                className="nl-back-btn"
                onClick={handleBack}
                title={t('nav.back')}
                aria-label={t('nav.back')}
              >
                <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
                <span>{t('nav.back')}</span>
              </button>
              <button
                type="button"
                className="nl-find-btn hide"
                onClick={() => navigate('/buses')}
              >
                {t('nav.findBus')}
              </button>
              {isAuthenticated && currentUser ? (
                <button
                  type="button"
                  className="hide"
                  onClick={() => navigate('/profile')}
                  title="Open account & saved routes"
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      className="w-5 h-5 rounded-full object-cover shrink-0 ring-1 ring-white/60"
                    />
                  ) : (
                    <span className="max-w-[96px] truncate">
                      {currentUser.name || t('nav.traveller')}
                    </span>
                  )}
                  {currentUser.avatarUrl && currentUser.name && (
                    <span className="max-w-[96px] truncate">{currentUser.name}</span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  className="hide"
                  onClick={() => navigate('/login')}
                >
                  {t('landing.navLogin')}
                </button>
              )}
              <button
                type="button"
                onClick={toggleDarkMode}
                className="shrink-0"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-200" />}
              </button>
            </nav>
          </div>

          <div className="anystop-hero-kick">
            <span>{t('privacy.kicker')}</span>
          </div>
          <h1>
            {t('privacy.titlePre')} <em>{t('privacy.titleEm')}</em>
          </h1>
          <p className="hero-lead">{t('privacy.subtitle')}</p>
          <div className="hero-meta">{t('privacy.updated')}</div>
        </div>
      </header>

      <main>
        <div className="wrap">
          <div className="summary-grid">
            <div className="sum-card">
              <div className="sum-ico">
                <Lock size={17} strokeWidth={2.1} />
              </div>
              <b>{t('privacy.sum1Title')}</b>
              <p>{t('privacy.sum1Desc')}</p>
            </div>
            <div className="sum-card">
              <div className="sum-ico">
                <UserCheck size={17} strokeWidth={2.1} />
              </div>
              <b>{t('privacy.sum2Title')}</b>
              <p>{t('privacy.sum2Desc')}</p>
            </div>
            <div className="sum-card">
              <div className="sum-ico">
                <Database size={17} strokeWidth={2.1} />
              </div>
              <b>{t('privacy.sum3Title')}</b>
              <p>{t('privacy.sum3Desc')}</p>
            </div>
          </div>

          <div className="doc-card">
            {sections.map((s) => (
              <section key={s.num} className="sec">
                <div className="sec-head">
                  <span className="sec-num">{s.num}</span>
                  <h2>{s.title}</h2>
                </div>
                <p>{s.body}</p>
              </section>
            ))}

            <div className="contact-cta-row">
              <div>
                <strong>{t('privacy.helpTitle')}</strong>
                <span>{t('privacy.helpSub')}</span>
              </div>
              <div className="cta-actions">
                <button type="button" className="btn-ghost" onClick={handleCopyEmail}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? t('privacy.copiedEmail') : 'support.anystop@gmail.com'}
                </button>
                <button type="button" className="btn-primary" onClick={() => navigate('/contact')}>
                  <Mail size={14} />
                  {t('landing.footerContact')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer>
        <div className="wrap">
          <span>{t('contact.footerCopy')}</span>
          <div className="flinks">
            <button type="button" onClick={handleBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ArrowLeft size={13} aria-hidden="true" />
              {t('nav.back')}
            </button>
            <button type="button" onClick={() => navigate('/')}>{t('nav.home')}</button>
            <button type="button" onClick={() => navigate('/buses')}>{t('nav.findBus')}</button>
            <button type="button" onClick={() => navigate('/contact')}>{t('nav.contact')}</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPage;
