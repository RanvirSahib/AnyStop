import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Zap, Landmark, Banknote, Calendar, Sun, Moon, ArrowRight, Bus, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import './LandingPage.css';

const NAMES = [
  "Chandigarh",
  "Kharar",
  "Gharuan",
  "Morinda",
  "Samrala",
  "Khamano",
  "Ludhiana",
  "Phillaur",
  "Jalandhar",
  "Zirakpur",
  "Ambala Cantt",
  "Cheema Chowk"
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { t, lang } = useLanguage();

  useEffect(() => {
    document.title = t('title.home');
  }, [t]);
  const navRef = useRef<HTMLElement>(null);
  const raceRef = useRef<HTMLElement>(null);
  const navRailRef = useRef<HTMLDivElement>(null);
  const navItemRefs = useRef<Record<'how' | 'features' | 'faq' | 'contact', HTMLElement | null>>({
    how: null,
    features: null,
    faq: null,
    contact: null,
  });
  const scrollLockUntilRef = useRef<number>(0);

  const [activeNav, setActiveNav] = useState<'how' | 'features' | 'faq' | 'contact' | null>(null);
  const [hoveredNav, setHoveredNav] = useState<'how' | 'features' | 'faq' | 'contact' | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [glider, setGlider] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });
  const [activeMini, setActiveMini] = useState<number | null>(null);

  const updateGlider = useCallback(() => {
    const key = hoveredNav ?? activeNav;
    const target = key ? navItemRefs.current[key] : null;
    if (!target || !navRailRef.current || target.offsetWidth === 0) {
      setGlider((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const labelWidth = Math.max(0, target.offsetWidth - 22);
    const isSelected = activeNav === key;
    const lineWidth = isSelected
      ? Math.max(18, Math.round(labelWidth * 0.42))
      : Math.max(20, Math.round(labelWidth * 0.55));
    const centeredLeft = target.offsetLeft + (target.offsetWidth - lineWidth) / 2;

    setGlider({
      left: centeredLeft,
      width: lineWidth,
      visible: true,
    });
  }, [hoveredNav, activeNav]);

  useLayoutEffect(() => {
    updateGlider();
  }, [updateGlider, lang]);

  useEffect(() => {
    window.addEventListener('resize', updateGlider, { passive: true });
    return () => window.removeEventListener('resize', updateGlider);
  }, [updateGlider]);

  const handleNavJump = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, key: 'how' | 'features' | 'faq') => {
    e.preventDefault();
    setActiveNav(key);
    setHoveredNav(null);
    setMobileNavOpen(false);
    scrollLockUntilRef.current = performance.now() + 700;
    const el = document.getElementById(key);
    if (el) {
      const navOffset = 82;
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navOffset);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const handleFindBus = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (isAuthenticated) {
      navigate('/buses');
    } else {
      navigate('/login');
    }
  };

  const handleLogin = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    navigate('/login');
  };

  useEffect(() => {
    const nav = navRef.current;
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (nav) {
            nav.classList.toggle('sc', window.scrollY > 20);
          }

          if (performance.now() >= scrollLockUntilRef.current) {
            setHoveredNav((prev) => (prev !== null ? null : prev));
            const howEl = document.getElementById('how');
            const featEl = document.getElementById('features');
            const faqEl = document.getElementById('faq');
            const threshold = 220;
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

            if (window.scrollY < 160) {
              setActiveNav(null);
            } else if (faqEl && (faqEl.getBoundingClientRect().top <= threshold || atBottom)) {
              setActiveNav('faq');
            } else if (featEl && featEl.getBoundingClientRect().top <= threshold) {
              setActiveNav('features');
            } else if (howEl && howEl.getBoundingClientRect().top <= threshold) {
              setActiveNav('how');
            } else {
              setActiveNav(null);
            }
          }

          // Reveal sections promptly on fast scrolls or End-key jumps
          const revealLimit = window.innerHeight * 1.06;
          document.querySelectorAll('.stopsense-landing .rv:not(.in), .stopsense-landing #race:not(.go)').forEach((el) => {
            if (el.getBoundingClientRect().top <= revealLimit) {
              if (el.classList.contains('rv')) el.classList.add('in');
              if (el.id === 'race') el.classList.add('go');
            }
          });
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            if (entry.target.id === 'race') {
              entry.target.classList.add('go');
            }
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px 80px 0px' }
    );

    document.querySelectorAll('.stopsense-landing .rv, .stopsense-landing #race').forEach((el) => {
      io.observe(el);
    });

    // Subtle hero ambient spotlight & CTA button interactions (phone remains stationary on mouse move)
    const hero = document.getElementById('top');
    const spot = document.getElementById('spot');

    const handlePointerMove = (e: PointerEvent) => {
      if (!hero || !spot) return;
      const r = hero.getBoundingClientRect();
      spot.style.setProperty('--sx', `${e.clientX - r.left}px`);
      spot.style.setProperty('--sy', `${e.clientY - r.top}px`);
    };

    const ctaBtns = document.querySelectorAll<HTMLElement>('.stopsense-landing .cta .btn');
    const onBtnMove = (e: MouseEvent) => {
      const b = e.currentTarget as HTMLElement;
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    };
    const onBtnLeave = (e: MouseEvent) => {
      (e.currentTarget as HTMLElement).style.translate = '';
    };

    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
      hero?.addEventListener('pointermove', handlePointerMove);
      ctaBtns.forEach((b) => {
        b.addEventListener('pointermove', onBtnMove);
        b.addEventListener('pointerleave', onBtnLeave);
      });
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      hero?.removeEventListener('pointermove', handlePointerMove);
      ctaBtns.forEach((b) => {
        b.removeEventListener('pointermove', onBtnMove);
        b.removeEventListener('pointerleave', onBtnLeave);
      });
    };
  }, []);

  return (
    <div className="stopsense-landing">
      {/* Navigation */}
      <nav id="nav" ref={navRef}>
        <div className="wrap">
          <a className="logo shrink-0" href="#top" title="AnyStop Home">
            <AnyStopLogo variant="navbar" animated={true} className="landing-brand-logo" />
          </a>
          <div className="links">
            <div
              className="nav-rail"
              ref={navRailRef}
              onMouseLeave={() => setHoveredNav(null)}
            >
              <span
                className={`nav-limelight ${hoveredNav ? 'is-hover' : ''} ${activeNav ? 'has-active' : ''}`}
                style={{
                  transform: `translate3d(${glider.left}px, 0, 0)`,
                  width: `${glider.width}px`,
                  opacity: glider.visible ? 1 : 0,
                }}
                aria-hidden="true"
              />
              <a
                ref={(el) => { navItemRefs.current.how = el; }}
                href="#how"
                className={`nav-rail-item ${activeNav === 'how' ? 'is-active' : ''} ${hoveredNav === 'how' ? 'is-hovered' : ''}`}
                onClick={(e) => handleNavJump(e, 'how')}
                onMouseEnter={() => setHoveredNav('how')}
                onPointerDown={() => setHoveredNav('how')}
              >
                {t('landing.navHow')}
              </a>
              <a
                ref={(el) => { navItemRefs.current.features = el; }}
                href="#features"
                className={`nav-rail-item ${activeNav === 'features' ? 'is-active' : ''} ${hoveredNav === 'features' ? 'is-hovered' : ''}`}
                onClick={(e) => handleNavJump(e, 'features')}
                onMouseEnter={() => setHoveredNav('features')}
                onPointerDown={() => setHoveredNav('features')}
              >
                {t('landing.navFeat')}
              </a>
              <a
                ref={(el) => { navItemRefs.current.faq = el; }}
                href="#faq"
                className={`nav-rail-item ${activeNav === 'faq' ? 'is-active' : ''} ${hoveredNav === 'faq' ? 'is-hovered' : ''}`}
                onClick={(e) => handleNavJump(e, 'faq')}
                onMouseEnter={() => setHoveredNav('faq')}
                onPointerDown={() => setHoveredNav('faq')}
              >
                {t('landing.navFaq')}
              </a>
              <button
                ref={(el) => { navItemRefs.current.contact = el; }}
                type="button"
                onClick={() => navigate('/contact')}
                onMouseEnter={() => setHoveredNav('contact')}
                onPointerDown={() => setHoveredNav('contact')}
                className={`nav-rail-item ${hoveredNav === 'contact' ? 'is-hovered' : ''}`}
              >
                {t('landing.navContact')}
              </button>
            </div>
            <LanguageSwitcher variant="dark" />
            <button
              type="button"
              onClick={(e) => toggleDarkMode(e)}
              className={`landing-theme-toggle-btn theme-toggle-btn ${darkMode ? 'is-night' : 'is-day'}`}
              title={darkMode ? "Switch to Day theme" : "Switch to Night theme"}
              aria-label="Toggle theme"
            >
              <span key={darkMode ? 'dark' : 'light'} className="theme-icon-container">
                {darkMode ? (
                  <Moon className="w-4 h-4 text-indigo-300 fill-indigo-300/40 theme-icon" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500 fill-amber-500/50 theme-icon" />
                )}
              </span>
              <span key={darkMode ? 'night-lbl' : 'day-lbl'} className="theme-mode-label hidden sm:inline">
                {darkMode ? 'Night' : 'Day'}
              </span>
            </button>
            <button type="button" className="btn" onClick={handleLogin}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
              {t('landing.navLogin')}
            </button>
            <button
              type="button"
              className="landing-mobile-menu-btn"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? <X size={18} strokeWidth={2.2} /> : <Menu size={18} strokeWidth={2.2} />}
            </button>
          </div>
        </div>
        {mobileNavOpen && (
          <div className="landing-mobile-drawer">
            <div className="wrap landing-mobile-drawer-inner">
              <button type="button" onClick={(e) => handleNavJump(e, 'how')}>{t('landing.navHow')}</button>
              <button type="button" onClick={(e) => handleNavJump(e, 'features')}>{t('landing.navFeat')}</button>
              <button type="button" onClick={(e) => handleNavJump(e, 'faq')}>{t('landing.navFaq')}</button>
              <button type="button" onClick={() => { setMobileNavOpen(false); navigate('/contact'); }}>{t('landing.navContact')}</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <header className="hero" id="top">
        <div className="spot" id="spot" aria-hidden="true" />
        <div className="wrap">
          <div>
            <div className="tag" aria-label={`${t('landing.tagFrom')} ${t('landing.tagTo')}`}>
              <span className="tag-emblem" aria-hidden="true">
                <AnyStopLogo variant="icon" height={24} animated={false} className="tag-logo" />
              </span>
              <span className="tag-label">{t('landing.tagFrom')}</span>
              <svg className="tag-route-svg" width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden="true">
                <circle cx="3" cy="6" r="2.2" fill="#FF5A4E" />
                <path d="M6.5 6H20" stroke="url(#tagRouteGrad)" strokeWidth="1.8" strokeDasharray="3 2.5" strokeLinecap="round" />
                <path d="M18.5 3L22.5 6L18.5 9" stroke="#FFB020" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="tagRouteGrad" x1="6.5" y1="6" x2="20" y2="6" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FF5A4E" />
                    <stop offset="1" stopColor="#FFB020" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="tag-label tag-label-em">{t('landing.tagTo')}</span>
            </div>
            <h1>
              {t('landing.heroTitlePre')} <em>{t('landing.heroTitleEm')}</em> {t('landing.heroTitlePost')}
            </h1>
            <p className="lead">
              {t('landing.heroLead')}
            </p>
            <div className="cta">
              <button type="button" className="btn b1" onClick={handleFindBus}>
                {t('landing.ctaStart')}
              </button>
              <a className="btn b2" href="#how">
                {t('landing.ctaHow')}
              </a>
            </div>
          </div>

          <div className="phone" id="phone" aria-hidden="true">
            <i className="glare" />
            <div className="fl l fl-stop" style={{ top: '2%' }}>
              <MapPin size={13} strokeWidth={2.2} className="fl-svg" />
              <span className="fl-k">{t('landing.flStopKicker')}</span>
              <strong className="fl-v">{t('landing.flStopVal')}</strong>
            </div>
            <div className="fl r fl-fare" style={{ top: '61%', animationDelay: '-1.5s' }}>
              <Banknote size={13} strokeWidth={2.1} className="fl-svg" />
              <span className="fl-k">{t('landing.flFareKicker')}</span>
              <strong className="fl-v fl-v-fare">~₹90</strong>
            </div>
            <div className="fl l fl-speed" style={{ bottom: '4%', animationDelay: '-3s' }}>
              <Zap size={13} strokeWidth={2.2} className="fl-svg" />
              <strong className="fl-v">{t('landing.flSpeedKicker')}</strong>
              <span className="fl-dot" aria-hidden="true">·</span>
              <span className="fl-k">{t('landing.flSpeedVal')}</span>
            </div>
            <div className="screen">
              <div
                className={`mini ${activeMini === 0 ? 'on' : ''}`}
                onClick={() => setActiveMini((prev) => (prev === 0 ? null : 0))}
              >
                <div className="tr">
                  <div>
                    6:00 AM<small>Chandigarh</small>
                  </div>
                  <div className="bar" />
                  <div>
                    7:40 AM<small>Ludhiana</small>
                  </div>
                </div>
                <span className="chip e"><Zap size={10} strokeWidth={2.4} />{t('landing.flSpeedKicker')}</span>
                <span className="chip g"><Landmark size={10} strokeWidth={2.2} />Government</span>
                <span className="chip" style={{ background: '#E8F5E9', color: '#1B5E20', fontWeight: 700 }}><Banknote size={10} strokeWidth={2.1} />~₹90</span>
                <span className="chip" style={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 600 }}><Calendar size={10} strokeWidth={2.2} />Daily</span>
                <div className="more">
                  <div>
                    <span>3 stops: Kharar → Morinda → Samrala</span>
                  </div>
                </div>
              </div>

              <div
                className={`mini ${activeMini === 1 ? 'on' : ''}`}
                onClick={() => setActiveMini((prev) => (prev === 1 ? null : 1))}
              >
                <div className="tr">
                  <div>
                    7:15 AM<small>Chandigarh</small>
                  </div>
                  <div className="bar" style={{ animationDelay: '.4s' }} />
                  <div>
                    10:05 AM<small>Ludhiana</small>
                  </div>
                </div>
                <span className="chip">
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="3" cy="8" r="2" fill="currentColor" />
                    <circle cx="8" cy="8" r="2" fill="currentColor" />
                    <circle cx="13" cy="8" r="2" fill="currentColor" />
                  </svg>
                  All-stop
                </span>
                <span className="chip" style={{ background: '#E8F5E9', color: '#1B5E20', fontWeight: 700 }}><Banknote size={10} strokeWidth={2.1} />~₹85</span>
                <span className="chip" style={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 600 }}><Calendar size={10} strokeWidth={2.2} />Daily</span>
                <div className="more">
                  <div>
                    <span>9 stops: halts at every town on the way</span>
                  </div>
                </div>
              </div>

              <div
                className={`mini ${activeMini === 2 ? 'on' : ''}`}
                onClick={() => setActiveMini((prev) => (prev === 2 ? null : 2))}
              >
                <div className="tr">
                  <div>
                    9:30 AM<small>Chandigarh</small>
                  </div>
                  <div className="bar" style={{ animationDelay: '.8s' }} />
                  <div>
                    11:10 AM<small>Ludhiana</small>
                  </div>
                </div>
                <span className="chip"><Bus size={10} strokeWidth={2.1} />Private</span>
                <span className="chip" style={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 600 }}><Calendar size={10} strokeWidth={2.2} />Daily</span>
                <div className="more">
                  <div>
                    <span>AC coach · you can book online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Marquee Ribbon */}
      <div className="mq" aria-label="Punjab Transit Major Stops Ribbon" title="Major Punjab Transit Route Stops (Live Flowing)">
        <div className="mq-track">
          <div className="mq-slide">
            {[...NAMES, ...NAMES].map((name, i) => (
              <span key={`a-${i}`}>{name}</span>
            ))}
          </div>
          <div className="mq-slide" aria-hidden="true">
            {[...NAMES, ...NAMES].map((name, i) => (
              <span key={`b-${i}`}>{name}</span>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <section id="how">
        <div className="wrap">
          <p className="kick rv">{t('landing.howKicker')}</p>
          <h2 className="rv">{t('landing.howTitle')}</h2>
          <p className="lede rv">{t('landing.howSub')}</p>
          <div className="steps">
            <div className="step rv">
              <b>1</b>
              <h3>{t('landing.step1Title')}</h3>
              <p>{t('landing.step1Desc')}</p>
            </div>
            <div className="step rv" style={{ ['--d' as any]: 1 }}>
              <b>2</b>
              <h3>{t('landing.step2Title')}</h3>
              <p>{t('landing.step2Desc')}</p>
            </div>
            <div className="step rv" style={{ ['--d' as any]: 2 }}>
              <b>3</b>
              <h3>{t('landing.step3Title')}</h3>
              <p>{t('landing.step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Race: Express or All-Stop */}
      <section className="race" id="race" ref={raceRef}>
        <div className="wrap">
          <p className="kick rv">
            {t('landing.raceKicker')}
          </p>
          <h2 className="rv text-white" style={{ color: '#FFFFFF' }}>{t('landing.raceTitle')}</h2>
          <p className="lede rv" style={{ color: '#DAD3F2' }}>
            {t('landing.raceSub')}
          </p>
          <div className="track fast">
            <div className="t" style={{ color: '#FFFFFF' }}>
              <span className="race-label" style={{ color: '#FFFFFF' }}>
                <span className="race-ico fast" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M2 7h3.5M1 10h2.5M2.5 13H5" stroke="#FF8A80" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
                    <path d="M12.2 2.5 6.8 10.6h4.1L9.6 17.5l6.4-8.6h-4.1l.3-6.4Z" fill="#FF5A4E" />
                  </svg>
                </span>
                {t('landing.raceFast')}
              </span>
              <span>1h 30m</span>
            </div>
            <div className="rail">
              <i style={{ left: '30%' }} />
              <i style={{ left: '60%' }} />
              <b>
                <svg width="44" height="26" viewBox="0 0 44 26" fill="none" aria-hidden="true">
                  <path d="M1 9h4M0 12.5h5.5M2 16h3.5" stroke="#FF8A80" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
                  <path d="M8 8.5C8 6.8 9.3 5.5 11 5.5h20.5c2.2 0 4.2 1.2 5.3 3l3.3 5.4c.5.8.7 1.7.7 2.6v1.8c0 1.2-1 2.2-2.2 2.2H9.8c-1 0-1.8-.8-1.8-1.8V8.5Z" fill="#FF5A4E" stroke="#1F1A3F" strokeWidth="1.1" />
                  <path d="M11 8.2h18.2l3.1 4.6H11V8.2Z" fill="#FFF7F0" opacity="0.95" />
                  <rect x="17" y="8.2" width="1.3" height="4.6" fill="#FF5A4E" opacity="0.7" />
                  <rect x="23.5" y="8.2" width="1.3" height="4.6" fill="#FF5A4E" opacity="0.7" />
                  <path d="M8.5 15h31.5" stroke="#FFB020" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="38.5" cy="17.2" r="1.3" fill="#FFD166" />
                  <circle cx="15" cy="21.2" r="3.2" fill="#171333" stroke="#FFFFFF" strokeWidth="1.1" />
                  <circle cx="15" cy="21.2" r="1.1" fill="#DAD3F2" />
                  <circle cx="32.5" cy="21.2" r="3.2" fill="#171333" stroke="#FFFFFF" strokeWidth="1.1" />
                  <circle cx="32.5" cy="21.2" r="1.1" fill="#DAD3F2" />
                </svg>
              </b>
            </div>
          </div>
          <div className="track slow">
            <div className="t" style={{ color: '#FFFFFF' }}>
              <span className="race-label" style={{ color: '#FFFFFF' }}>
                <span className="race-ico slow" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M2.5 10h15" stroke="#FFB020" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="4" cy="10" r="2.6" fill="#FFFFFF" stroke="#FFB020" strokeWidth="1.6" />
                    <circle cx="10" cy="10" r="2.6" fill="#FFFFFF" stroke="#FFB020" strokeWidth="1.6" />
                    <circle cx="16" cy="10" r="2.6" fill="#FFFFFF" stroke="#FFB020" strokeWidth="1.6" />
                  </svg>
                </span>
                {t('landing.raceSlow')}
              </span>
              <span>2h 45m</span>
            </div>
            <div className="rail">
              <i style={{ left: '12%' }} />
              <i style={{ left: '24%' }} />
              <i style={{ left: '36%' }} />
              <i style={{ left: '48%' }} />
              <i style={{ left: '60%' }} />
              <i style={{ left: '72%' }} />
              <i style={{ left: '84%' }} />
              <b>
                <svg width="42" height="26" viewBox="0 0 42 26" fill="none" aria-hidden="true">
                  <rect x="4" y="5" width="33" height="15.5" rx="4" fill="#FFB020" stroke="#1F1A3F" strokeWidth="1.1" />
                  <rect x="13" y="3.2" width="14" height="2.4" rx="1.2" fill="#1F1A3F" stroke="#FFD166" strokeWidth="0.9" />
                  <rect x="7" y="8" width="6.2" height="4.8" rx="1" fill="#FFF9F0" />
                  <rect x="15" y="8" width="6.2" height="4.8" rx="1" fill="#FFF9F0" />
                  <rect x="23" y="8" width="6.2" height="4.8" rx="1" fill="#FFF9F0" />
                  <path d="M31 8h3.5c1.1 0 1.8.8 2 1.8l.4 3h-5.9V8Z" fill="#FFF9F0" />
                  <path d="M4.5 15h32" stroke="#FF5A4E" strokeWidth="1.5" />
                  <circle cx="35.3" cy="17.2" r="1.2" fill="#FFF9F0" />
                  <circle cx="12.5" cy="21" r="3.2" fill="#171333" stroke="#FFFFFF" strokeWidth="1.1" />
                  <circle cx="12.5" cy="21" r="1.1" fill="#DAD3F2" />
                  <circle cx="29.5" cy="21" r="3.2" fill="#171333" stroke="#FFFFFF" strokeWidth="1.1" />
                  <circle cx="29.5" cy="21" r="1.1" fill="#DAD3F2" />
                </svg>
              </b>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features">
        <div className="wrap">
          <p className="kick rv">{t('landing.featKicker')}</p>
          <h2 className="rv">{t('landing.featTitle')}</h2>
          <p className="lede rv">{t('landing.featSub')}</p>
          <div className="feats">
            {/* Row 1 Left (50% Bento): Any stop to any stop */}
            <div className="f f-wide f-coral rv">
              <div className="f-head">
                <div className="f-glyph" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <path d="M14 24.5s-6.5-5.8-6.5-11.5a6.5 6.5 0 1 1 13 0c0 5.7-6.5 11.5-6.5 11.5Z" fill="#FF5A4E" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                    <circle cx="14" cy="12.5" r="2.6" fill="#FF5A4E" />
                  </svg>
                </div>
              </div>
              <h3>{t('landing.feat1Title')}</h3>
              <p>{t('landing.feat1Desc')}</p>
              <div className="f-route-strip" aria-hidden="true">
                <span className="f-node"><i />{t('landing.feat1PreviewA')}</span>
                <span className="f-dash" />
                <span className="f-node"><i />{t('landing.feat1PreviewB')}</span>
                <span className="f-dash" />
                <span className="f-node"><i />{t('landing.feat1PreviewC')}</span>
              </div>
            </div>

            {/* Row 1 Right (50% Bento): Live spotted updates */}
            <div className="f f-wide f-teal rv" style={{ ['--d' as any]: 1 }}>
              <div className="f-head">
                <div className="f-glyph" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <circle cx="11" cy="10" r="3.4" fill="#0D9488" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M4.5 22c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M19.5 8.5a6.5 6.5 0 0 1 0 9M22.5 5.5a10.5 10.5 0 0 1 0 15" stroke="#0D9488" strokeWidth="1.9" strokeLinecap="round" />
                  </svg>
                </div>
                <span className="f-tag f-tag-live">
                  <i className="f-tag-dot" aria-hidden="true" />
                  {t('landing.feat7Badge')}
                </span>
              </div>
              <h3>{t('landing.feat7Title')}</h3>
              <p>{t('landing.feat7Desc')}</p>
              <div className="f-foot">
                <button type="button" className="f-link-btn" onClick={() => navigate('/spotted')}>
                  {t('landing.feat7Cta')}
                  <ArrowRight size={14} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {/* Row 2 (3-column compact): Express vs All-stop */}
            <div className="f f-amber rv">
              <div className="f-head">
                <div className="f-glyph" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <path d="M15.8 4 7.5 15.5h5.8L11.8 24l8.7-11.8h-5.8L15.8 4Z" fill="#FFB020" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                    <path d="M3.5 10.5h3M2.5 14h2" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <h3>{t('landing.feat2Title')}</h3>
              <p>{t('landing.feat2Desc')}</p>
            </div>

            {/* Row 2 (3-column compact): Government & private */}
            <div className="f f-indigo rv" style={{ ['--d' as any]: 1 }}>
              <div className="f-head">
                <div className="f-glyph" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <path d="M4.5 11 14 5l9.5 6H4.5Z" fill="#4F46E5" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                    <path d="M7.5 11v9M11.8 11v9M16.2 11v9M20.5 11v9M4 22.5h20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <h3>{t('landing.feat3Title')}</h3>
              <p>{t('landing.feat3Desc')}</p>
            </div>

            {/* Row 2 (3-column compact): Max fares (incl. GST) */}
            <div className="f f-emerald rv" style={{ ['--d' as any]: 2 }}>
              <div className="f-head">
                <div className="f-glyph" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <rect x="3.5" y="7" width="21" height="14" rx="3" fill="#059669" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M10.5 11.2h6.5M10.5 14h6.5M12.5 11.2c1.8 0 2.5 1 2.5 2.4s-.9 2.4-2.8 2.4h-1.4l3.8 3.2" stroke="#059669" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
              <h3>{t('landing.feat4Title')}</h3>
              <p>{t('landing.feat4Desc')}</p>
            </div>

            {/* Row 3 Full Width: Same daily timetable */}
            <div className="f f-full f-plum rv">
              <div className="f-head">
                <div className="f-glyph" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <rect x="4" y="6.5" width="20" height="17" rx="3" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M4 11.5h20" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M9.5 4v4M18.5 4v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <rect x="8.5" y="15" width="3.5" height="3.5" rx="0.8" fill="#FF5A4E" />
                    <rect x="14.5" y="15" width="5" height="1.8" rx="0.9" fill="currentColor" opacity="0.45" />
                    <rect x="14.5" y="18.5" width="3.5" height="1.8" rx="0.9" fill="currentColor" opacity="0.45" />
                  </svg>
                </div>
                <span className="f-tag f-tag-muted">{t('landing.feat5DailyPill')}</span>
              </div>
              <h3>{t('landing.feat5Title')}</h3>
              <p>{t('landing.feat5Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" id="faq">
        <div className="wrap" style={{ maxWidth: '760px' }}>
          <p className="kick rv">{t('landing.faqKicker')}</p>
          <h2 className="rv">{t('landing.faqTitle')}</h2>
          <br />
          <details className="rv">
            <summary>{t('landing.faq1Q')}</summary>
            <p>{t('landing.faq1A')}</p>
          </details>
          <details className="rv">
            <summary>{t('landing.faq2Q')}</summary>
            <p>{t('landing.faq2A')}</p>
          </details>
          <details className="rv">
            <summary>{t('landing.faq3Q')}</summary>
            <p>{t('landing.faq3A')}</p>
          </details>
          <details className="rv">
            <summary>{t('landing.faq4Q')}</summary>
            <p>{t('landing.faq4A')}</p>
          </details>
        </div>
      </section>

      {/* Final Call to Action */}
      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="final rv">
            <h2>{t('landing.finalTitle')}</h2>
            <p>{t('landing.finalSub')}</p>
            <button type="button" className="btn" onClick={handleFindBus}>
              {t('landing.finalBtn')}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="wrap">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span>{t('landing.footerCopy')}</span>
            <span style={{ fontSize: '13px' }}>
              {t('finder.designedBy')}{' '}
              <a
                href="https://pocketsitestudio.in/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ marginLeft: 0, textDecoration: 'underline' }}
              >
                PocketSite Studio
              </a>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <button type="button" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }} onClick={() => navigate('/contact')}>{t('landing.footerContact')}</button>
            <button type="button" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }} onClick={() => navigate('/privacy')}>{t('nav.privacy')}</button>
            <button type="button" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }} onClick={handleLogin}>{t('landing.footerLogin')}</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
