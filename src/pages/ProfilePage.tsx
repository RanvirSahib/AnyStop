import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, ArrowLeft, Bus, Zap, MapPin, ShieldCheck, Building2, Users, Globe, Camera, Trash2, Check, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { StopSelectMenu } from '../components/StopSelectMenu';
import { useLanguage } from '../context/LanguageContext';
import { AppLang, TRANSLATIONS } from '../i18n/translations';
import { STOPS } from '../data/transitData';
import { PRESET_AVATARS } from '../data/presetAvatars';
import { isValidLocation, areLocationsSame } from '../utils/transitEngine';
import './ProfilePage.css';

const GRADIENTS = [
  'linear-gradient(135deg,#FF5A4E,#B8338A)',
  'linear-gradient(135deg,#0B8F82,#1F1A3F)',
  'linear-gradient(135deg,#FFB020,#FF5A4E)',
  'linear-gradient(135deg,#6E64E6,#B8338A)',
  'linear-gradient(135deg,#12B5A6,#6E64E6)'
];

const DEFAULT_ROUTES: [string, string][] = [
  ['Chandigarh ISBT 43', 'Ludhiana Bus Stand'],
  ['Kharar', 'Morinda']
];

interface ProfilePrefs {
  type: 'any' | 'E' | 'L';
  own: 'any' | 'G' | 'P';
  lang: 'en' | 'pa' | 'hi';
  alerts: boolean;
  fares: boolean;
  book: boolean;
  gradientIndex: number;
  routes: [string, string][];
}

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, updateUser, uploadAvatarImage, removeAvatarImage, logout, isAuthenticated, isLoadingAuth } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    document.title = t('title.profile');
  }, [t]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab selection: 0 = Routes, 1 = Preferences, 2 = Account
  const [activeTab, setActiveTab] = useState<number>(0);

  // Profile preferences state
  const [prefs, setPrefs] = useState<ProfilePrefs>(() => {
    try {
      const stored = localStorage.getItem('ss_profile');
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          type: parsed.type || 'any',
          own: parsed.own || 'any',
          lang: parsed.lang || 'en',
          alerts: parsed.alerts ?? true,
          fares: parsed.fares ?? true,
          book: parsed.book ?? true,
          gradientIndex: parsed.gradientIndex || 0,
          routes: Array.isArray(parsed.routes) && parsed.routes.length ? parsed.routes : DEFAULT_ROUTES
        };
      }
    } catch {
      // Fallback
    }
    return {
      type: 'any',
      own: 'any',
      lang: 'en',
      alerts: true,
      fares: true,
      book: true,
      gradientIndex: 0,
      routes: DEFAULT_ROUTES
    };
  });

  // Account form fields
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.phoneOrEmail?.includes('@') ? currentUser.phoneOrEmail : '');
  const [phone, setPhone] = useState(!currentUser?.phoneOrEmail?.includes('@') ? currentUser?.phoneOrEmail || '' : '');

  // Add route form fields
  const [routeFrom, setRouteFrom] = useState('');
  const [routeTo, setRouteTo] = useState('');
  const [routeError, setRouteError] = useState('');
  const [accountError, setAccountError] = useState('');

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track animating deletion route index
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

  const showToast = (msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  // Sync state when currentUser updates
  useEffect(() => {
    if (currentUser) {
      if (currentUser.name) setFullName(currentUser.name);
      if (currentUser.phoneOrEmail?.includes('@')) {
        setEmail(currentUser.phoneOrEmail);
      } else if (currentUser.phoneOrEmail) {
        setPhone(currentUser.phoneOrEmail);
      }
    }
  }, [currentUser]);

  // Save prefs to localStorage whenever changed
  useEffect(() => {
    try {
      localStorage.setItem('ss_profile', JSON.stringify(prefs));
    } catch {
      // Ignore quota errors
    }
  }, [prefs]);

  // Auth gate
  useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isLoadingAuth, isAuthenticated, navigate]);

  const handleOpenAvatarPicker = () => {
    setActiveTab(2);
    if (!currentUser?.avatarUrl) {
      const nextIdx = (prefs.gradientIndex + 1) % GRADIENTS.length;
      setPrefs((prev) => ({ ...prev, gradientIndex: nextIdx }));
    }
  };

  // Add custom photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please pick an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const src = evt.target?.result as string;
      if (!src) return;

      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

        showToast('Saving profile picture...');
        await uploadAvatarImage(dataUrl);
        showToast('Profile photo updated ✓');
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Remove saved route with smooth slide animation
  const handleRemoveRoute = (index: number) => {
    setDeletingIndex(index);
    setTimeout(() => {
      setPrefs((prev) => {
        const updated = [...prev.routes];
        updated.splice(index, 1);
        return { ...prev, routes: updated };
      });
      setDeletingIndex(null);
      showToast('Route removed');
    }, 320);
  };

  // Add a route
  const handleAddRoute = () => {
    const a = routeFrom.trim();
    const b = routeTo.trim();

    if (!a || !b) {
      setRouteError('Pick both a starting and destination city or stop.');
      return;
    }

    if (!isValidLocation(a, STOPS) || !isValidLocation(b, STOPS)) {
      setRouteError('Pick a city or stop from the list for both boxes.');
      return;
    }

    if (areLocationsSame(a, b)) {
      setRouteError('Choose two different cities or stops.');
      return;
    }

    if (prefs.routes.some((r) => r[0].toLowerCase() === a.toLowerCase() && r[1].toLowerCase() === b.toLowerCase())) {
      setRouteError('You already saved this route.');
      return;
    }

    setRouteError('');
    setPrefs((prev) => ({
      ...prev,
      routes: [[a, b], ...prev.routes]
    }));
    setRouteFrom('');
    setRouteTo('');
    showToast('Route saved ✓');
  };

  // Save Account Changes
  const handleSaveAccount = async () => {
    const n = fullName.trim();
    const e = email.trim();
    const p = phone.replace(/[\s-]/g, '');

    const errors: string[] = [];
    if (n.length < 2) errors.push('Enter your name.');
    if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) errors.push('Email looks wrong.');
    if (p && !/^[6-9]\d{9}$/.test(p)) errors.push('Phone must be a valid 10-digit number.');

    if (errors.length) {
      setAccountError(errors.join(' '));
      return;
    }

    setAccountError('');
    await updateUser({
      name: n,
      phoneOrEmail: e || p || currentUser?.phoneOrEmail
    });

    showToast('Profile updated ✓');
  };

  // Navigate to bus finder for selected route
  const handleFindBusesForRoute = (from: string, to: string) => {
    navigate(`/buses?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  };

  // Sign out
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (isLoadingAuth) {
    return (
      <div className="profile-page min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[var(--coral)] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-[var(--muted)]">Loading AnyStop Profile...</span>
        </div>
      </div>
    );
  }

  const initial = (fullName || currentUser?.name || 'Traveller').trim()[0]?.toUpperCase() || 'T';
  const activeGradient = GRADIENTS[prefs.gradientIndex % GRADIENTS.length];

  return (
    <div className="profile-page">
      {/* Hero Header */}
      <header className="hero">
        <div className="wrap">
          <div className="top">
            <div
              className="logo cursor-pointer shrink-0"
              onClick={() => navigate('/buses')}
              title="Go to AnyStop Bus Finder"
            >
              <AnyStopLogo variant="navbar" animated={true} className="profile-brand-logo" />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <LanguageSwitcher variant="dark" />
              <button
                type="button"
                onClick={toggleDarkMode}
                className="tbtn shrink-0 theme-toggle-btn"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-200" />}
              </button>

              <button
                type="button"
                onClick={() => navigate('/buses')}
                className="tl"
                title="Return to Bus Search"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('nav.findBus')}</span>
              </button>
            </div>
          </div>

          <div className="who">
            <button
              className="av"
              id="av"
              onClick={handleOpenAvatarPicker}
              onContextMenu={(e) => {
                e.preventDefault();
                fileInputRef.current?.click();
              }}
              style={{ ['--g' as any]: activeGradient }}
              aria-label="Choose avatar or upload photo"
              title="Click to pick an avatar or upload a photo"
            >
              {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt={fullName || 'User'} />
              ) : (
                <span id="ini">{initial}</span>
              )}
              <span className="av-edit-badge" aria-hidden="true">
                <Camera className="w-3.5 h-3.5" strokeWidth={2.4} />
              </span>
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
            />

            <div>
              <h1 id="nm">{currentUser?.isGuest ? t('nav.guest') : fullName || currentUser?.name || t('nav.traveller')}</h1>
              <p id="em">{email || phone || currentUser?.phoneOrEmail || t('profile.addEmailHint')}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="wrap">
        {/* Floating Quick Stats */}
        <div className="stats">
          <div className="st">
            <b id="s1">{prefs.routes.length}</b>
            <span>{t('profile.savedRoutesStat')}</span>
          </div>
          <div className="st">
            <b id="s2">
              {prefs.type === 'E'
                ? t('profile.choiceFast')
                : prefs.type === 'L'
                  ? t('profile.choiceLocal')
                  : t('profile.typeAny')}
            </b>
            <span>{t('profile.busTypeStat')}</span>
          </div>
        </div>

        {/* 3-Tab Segmented Switcher */}
        <div
          className="seg"
          id="seg"
          role="tablist"
          style={{ ['--i' as any]: activeTab }}
        >
          <button
            role="tab"
            aria-selected={activeTab === 0}
            onClick={() => setActiveTab(0)}
          >
            {t('profile.tabRoutes')}
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 1}
            onClick={() => setActiveTab(1)}
          >
            {t('profile.tabPrefs')}
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 2}
            onClick={() => setActiveTab(2)}
          >
            {t('profile.tabAccount')}
          </button>
        </div>

        {/* Tab 0: Saved Routes */}
        <section className={`panel ${activeTab === 0 ? 'on' : ''}`} id="p0">
          <div className="card">
            <h2>{t('profile.savedRoutesTitle')}</h2>
            <p className="sub">{t('profile.savedRoutesSub')}</p>
            <div id="rl">
              {prefs.routes.length > 0 ? (
                prefs.routes.map((r, i) => (
                  <div
                    key={`${r[0]}-${r[1]}-${i}`}
                    className={`route ${deletingIndex === i ? 'out' : ''}`}
                  >
                    <div className="rt">
                      <b>{r[0]}</b>
                      <i />
                      <b>{r[1]}</b>
                    </div>
                    <button
                      type="button"
                      className="mini"
                      onClick={() => handleFindBusesForRoute(r[0], r[1])}
                    >
                      {t('profile.findBusesBtn')}
                    </button>
                    <button
                      type="button"
                      className="x"
                      aria-label={t('profile.removeRouteBtn')}
                      title={t('profile.removeRouteBtn')}
                      onClick={() => handleRemoveRoute(i)}
                    >
                      ✕
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty">{t('profile.noSavedRoutes')}</div>
              )}
            </div>
          </div>

          <div className="card add-route-card">
            <h2>{t('profile.addRouteTitle')}</h2>
            <div className="two">
              <StopSelectMenu
                id="rf"
                label={t('profile.fromUpper')}
                value={routeFrom}
                stops={STOPS}
                placeholder={t('search.exFrom')}
                otherValue={routeTo}
                onChange={(val) => {
                  setRouteFrom(val);
                  if (routeError) setRouteError('');
                }}
              />
              <StopSelectMenu
                id="rtt"
                label={t('profile.toUpper')}
                value={routeTo}
                stops={STOPS}
                placeholder={t('search.exTo')}
                otherValue={routeFrom}
                onChange={(val) => {
                  setRouteTo(val);
                  if (routeError) setRouteError('');
                }}
              />
            </div>
            {routeError && <div className="err" role="alert">{routeError}</div>}
            <button className="btn" type="button" onClick={handleAddRoute}>
              {t('profile.saveRouteBtn')}
            </button>
          </div>
        </section>

        {/* Tab 1: Preferences */}
        <section className={`panel ${activeTab === 1 ? 'on' : ''}`} id="p1">
          <div className="card">
            <h2>{t('profile.busChoicesTitle')}</h2>

            <p className="lbl">{t('profile.whichBusesLabel')}</p>
            <div className="pills" id="pt">
              {[
                { key: 'any', label: t('profile.choiceAnyBus'), icon: Bus },
                { key: 'E', label: t('profile.choiceFast'), icon: Zap },
                { key: 'L', label: t('profile.choiceLocal'), icon: MapPin }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  className="pill"
                  aria-pressed={prefs.type === key}
                  onClick={() => {
                    setPrefs((prev) => ({ ...prev, type: key as 'any' | 'E' | 'L' }));
                    showToast(t('profile.savedShortToast'));
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <p className="lbl">{t('profile.showByLabel')}</p>
            <div className="pills" id="po">
              {[
                { key: 'any', label: t('profile.ownerAny'), icon: Users },
                { key: 'G', label: t('profile.ownerGov'), icon: ShieldCheck },
                { key: 'P', label: t('profile.ownerPvt'), icon: Building2 }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  className="pill"
                  aria-pressed={prefs.own === key}
                  onClick={() => {
                    setPrefs((prev) => ({ ...prev, own: key as 'any' | 'G' | 'P' }));
                    showToast(t('profile.savedShortToast'));
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <p className="lbl">{t('profile.appLangLabel')}</p>
            <div className="pills" id="pl">
              {[
                { key: 'en', label: 'English' },
                { key: 'pa', label: 'ਪੰਜਾਬੀ' },
                { key: 'hi', label: 'हिन्दी' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  className="pill"
                  aria-pressed={lang === key}
                  onClick={() => {
                    const next = key as AppLang;
                    setLang(next);
                    setPrefs((prev) => ({ ...prev, lang: next }));
                    showToast(TRANSLATIONS[next]['profile.langSavedToast']);
                  }}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2>{t('profile.alertsTitle')}</h2>
            <div className="tg">
              <div>
                <b>{t('profile.liveAlertsTitle')}</b>
                <small>{t('profile.liveAlertsSub')}</small>
              </div>
              <button
                type="button"
                className="sw"
                role="switch"
                aria-checked={prefs.alerts}
                aria-label={t('profile.liveAlertsTitle')}
                onClick={() => {
                  setPrefs((prev) => ({ ...prev, alerts: !prev.alerts }));
                  showToast(!prefs.alerts ? t('profile.alertsOnToast') : t('profile.alertsOffToast'));
                }}
              />
            </div>

            <div className="tg">
              <div>
                <b>{t('profile.fareTitle')}</b>
                <small>{t('profile.fareSub')}</small>
              </div>
              <button
                type="button"
                className="sw"
                role="switch"
                aria-checked={prefs.fares}
                aria-label={t('profile.fareTitle')}
                onClick={() => {
                  setPrefs((prev) => ({ ...prev, fares: !prev.fares }));
                  showToast(!prefs.fares ? t('profile.fareOnToast') : t('profile.fareOffToast'));
                }}
              />
            </div>

            <div className="tg">
              <div>
                <b>{t('profile.onlineTitle')}</b>
                <small>{t('profile.onlineSub')}</small>
              </div>
              <button
                type="button"
                className="sw"
                role="switch"
                aria-checked={prefs.book}
                aria-label={t('profile.onlineTitle')}
                onClick={() => {
                  setPrefs((prev) => ({ ...prev, book: !prev.book }));
                  showToast(!prefs.book ? t('profile.onlineOnToast') : t('profile.onlineOffToast'));
                }}
              />
            </div>
          </div>
        </section>

        {/* Tab 2: Account Details */}
        <section className={`panel ${activeTab === 2 ? 'on' : ''}`} id="p2">
          <div className="card profile-photo-card">
            <div className="profile-photo-head">
              <div
                className="profile-photo-preview"
                style={!currentUser?.avatarUrl ? { background: activeGradient } : undefined}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                title="Click to upload profile picture"
              >
                {currentUser?.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt={fullName || 'Profile picture'} />
                ) : (
                  <span>{initial}</span>
                )}
              </div>

              <div className="profile-photo-info">
                <h2>{t('profile.picTitle')}</h2>
                <p className="sub">{t('profile.picSub')}</p>
                <div className="profile-photo-actions">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="photo-btn primary"
                  >
                    <Camera className="w-4 h-4 shrink-0" />
                    <span>{t('profile.uploadPhotoBtn')}</span>
                  </button>
                  {currentUser?.avatarUrl && (
                    <button
                      type="button"
                      onClick={async () => {
                        await removeAvatarImage();
                        showToast(t('profile.photoRemovedToast'));
                      }}
                      className="photo-btn danger"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="avatar-presets-wrap">
              <div className="avatar-presets-title">
                <Sparkles className="w-3.5 h-3.5 text-[var(--coral)]" />
                <span>Or pick an avatar</span>
              </div>
              <div className="avatar-presets-grid" role="list" aria-label="Preset Gen-Z avatars">
                {PRESET_AVATARS.map((preset) => {
                  const isActive = currentUser?.avatarUrl === preset.dataUrl;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={async () => {
                        await uploadAvatarImage(preset.dataUrl);
                        showToast(`${preset.label} avatar saved ✓`);
                      }}
                      className={`avatar-preset-item ${isActive ? 'active' : ''}`}
                      title={`${preset.label} (${preset.category})`}
                      aria-label={`Select ${preset.label} avatar`}
                      aria-pressed={isActive}
                    >
                      <img src={preset.dataUrl} alt={preset.label} />
                      {isActive && (
                        <span className="avatar-preset-check" aria-hidden="true">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                      <span className="avatar-preset-label">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card">
            <h2>{t('profile.detailsTitle')}</h2>

            <label className="f">
              <span>{t('profile.fullNameUpper')}</span>
              <input
                className="inp"
                id="an"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                placeholder="Your name"
                maxLength={50}
              />
            </label>

            <label className="f">
              <span>{t('profile.emailUpper')}</span>
              <input
                className="inp"
                id="ae"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={60}
              />
            </label>

            <label className="f">
              <span>{t('profile.phoneUpper')}</span>
              <input
                className="inp"
                id="ap"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                placeholder="10-digit mobile number"
                maxLength={15}
              />
            </label>

            {accountError && <div className="err" role="alert">{accountError}</div>}

            <button className="btn" type="button" onClick={handleSaveAccount}>
              {t('profile.saveDetailsBtn')}
            </button>
          </div>

          <button className="btn out" type="button" onClick={handleLogout}>
            {t('profile.signOutBtn')}
          </button>
        </section>

        <p className="note">
          {t('profile.syncFooter')}{' '}
          <button
            type="button"
            onClick={() => navigate('/privacy')}
            style={{ background: 'transparent', border: 'none', color: 'var(--coral)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', padding: 0, font: 'inherit' }}
          >
            {t('nav.privacy')}
          </button>
        </p>
      </main>

      {/* Floating Animated Toast */}
      {toastMessage ? (
        <div className="toast on" role="status">
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
};

export default ProfilePage;
