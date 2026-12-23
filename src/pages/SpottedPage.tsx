import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Radio,
  Plus,
  Users,
  Send,
  CheckCircle2,
  MapPin,
  Sparkles,
  Navigation,
  Bus,
  Zap,
  MessageSquareQuote,
  AlertCircle,
  Building2,
  ChevronDown,
  X
} from 'lucide-react';
import { SpottedReport } from '../types/transit';
import { ALL_PUNJAB_LOCATIONS } from '../data/transitData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { formatLocationDisplay, renderHighlightedLocation } from '../components/StopSelectMenu';
import { OPERATOR_FLEET_OPTIONS } from '../components/SpottedFeedModal';
import { SharedBusCard } from '../components/SharedBusCard';
import { loadSpottedReports, saveSpottedReports } from '../utils/spottedStorage';
import './SpottedPage.css';

export const SpottedPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialStopParam = searchParams.get('stop') || '';
  const { isAuthenticated, currentUser } = useAuth();
  const { t } = useLanguage();

  const [reports, setReports] = useState<SpottedReport[]>(() => loadSpottedReports());
  const [showAddForm, setShowAddForm] = useState<boolean>(true);
  const [operator, setOperator] = useState('');
  const [isOperatorOpen, setIsOperatorOpen] = useState(false);
  const [operatorHighlightedIndex, setOperatorHighlightedIndex] = useState(0);
  const operatorMenuRef = useRef<HTMLDivElement>(null);

  const [stop, setStop] = useState(initialStopParam);
  const [isStopOpen, setIsStopOpen] = useState(false);
  const [stopHighlightedIndex, setStopHighlightedIndex] = useState(0);
  const stopMenuRef = useRef<HTMLDivElement>(null);

  const [direction, setDirection] = useState('');
  const [isDirectionOpen, setIsDirectionOpen] = useState(false);
  const [directionHighlightedIndex, setDirectionHighlightedIndex] = useState(0);
  const directionMenuRef = useRef<HTMLDivElement>(null);

  const [speedType, setSpeedType] = useState<'Express' | 'Local'>('Express');
  const [crowdLevel, setCrowdLevel] = useState<'Low' | 'Moderate' | 'Heavy Rush'>('Moderate');
  const [statusNote, setStatusNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [spamError, setSpamError] = useState<string | null>(null);
  const lastSubmitRef = useRef<number>(0);

  useEffect(() => {
    document.title = t('title.spotted');
  }, [t]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (operatorMenuRef.current && !operatorMenuRef.current.contains(target)) {
        setIsOperatorOpen(false);
      }
      if (stopMenuRef.current && !stopMenuRef.current.contains(target)) {
        setIsStopOpen(false);
      }
      if (directionMenuRef.current && !directionMenuRef.current.contains(target)) {
        setIsDirectionOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredStopLocations = useMemo(() => {
    const q = stop.trim().toLowerCase();
    if (!q) return ALL_PUNJAB_LOCATIONS.slice(0, 60);
    return ALL_PUNJAB_LOCATIONS.filter((loc) => {
      const formatted = formatLocationDisplay(loc).toLowerCase();
      return loc.toLowerCase().includes(q) || formatted.includes(q);
    });
  }, [stop]);

  const filteredDirectionLocations = useMemo(() => {
    const q = direction.replace(/^towards\s+/i, '').trim().toLowerCase();
    if (!q) return ALL_PUNJAB_LOCATIONS.slice(0, 60);
    return ALL_PUNJAB_LOCATIONS.filter((loc) => {
      const formatted = formatLocationDisplay(loc).toLowerCase();
      return loc.toLowerCase().includes(q) || formatted.includes(q);
    });
  }, [direction]);

  const isFormValid = Boolean(operator.trim() && stop.trim() && direction.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    const now = Date.now();
    if (now - lastSubmitRef.current < 4000) {
      setSpamError('Please wait a few seconds before sharing another sighting.');
      setTimeout(() => setSpamError(null), 3000);
      return;
    }
    lastSubmitRef.current = now;

    const newReport: SpottedReport = {
      id: `spot-${Date.now()}`,
      timestamp: Date.now(),
      operator: operator.trim().slice(0, 80),
      stop: stop.trim().slice(0, 80),
      direction: direction.trim().slice(0, 80),
      speedType,
      crowdLevel,
      statusNote: statusNote.trim().slice(0, 140) || 'Bus spotted running on corridor'
    };

    const updated = [newReport, ...reports].slice(0, 50);
    setReports(updated);
    saveSpottedReports(updated);

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setShowAddForm(false);
      setOperator('');
      setStop('');
      setDirection('');
      setStatusNote('');
    }, 1200);
  };

  const handleDeleteReport = (reportId: string) => {
    setReports((prev) => {
      const updated = prev.filter((r) => r.id !== reportId);
      saveSpottedReports(updated);
      return updated;
    });
  };

  return (
    <div className="spotted-page">
      {/* Hero Header */}
      <header className="hero">
        <div className="wrap">
          <div className="top">
            <div
              className="logo shrink-0 cursor-pointer"
              onClick={() => navigate('/buses')}
              title="Go to AnyStop Bus Finder"
            >
              <AnyStopLogo variant="navbar" animated={true} height="34px" />
            </div>

            <div className="nav-actions">
              <button
                type="button"
                className="nav-pill"
                onClick={() => navigate('/buses')}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('nav.findBus')}</span>
              </button>
              <LanguageSwitcher variant="dark" />

              {isAuthenticated && currentUser ? (
                <button
                  type="button"
                  className="nav-pill"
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
                      {currentUser.isGuest ? t('nav.guest') : currentUser.name || t('nav.traveller')}
                    </span>
                  )}
                  {currentUser.avatarUrl && currentUser.name && (
                    <span className="hidden sm:inline max-w-[96px] truncate">
                      {currentUser.isGuest ? t('nav.guest') : currentUser.name}
                    </span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  className="nav-pill hidden sm:inline-flex"
                  onClick={() => navigate('/login')}
                >
                  {t('landing.navLogin')}
                </button>
              )}
            </div>
          </div>

          <div className="anystop-hero-kick">{t('spot.kicker')}</div>
          <h1>
            {t('spot.titlePre')}<br />
            <em>{t('spot.titleEm')}</em>
          </h1>
          <p>
            {t('spot.subtitle')}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="wrap pb-12">
        {/* Top Action Banner */}
        <div className="action-banner">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0B8F82] to-[#12B3A4] text-white flex items-center justify-center shadow-sm shrink-0">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <b className="font-display text-sm sm:text-base text-[var(--ink)]">
                  {initialStopParam || t('spot.allCorridors')}
                </b>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t(reports.length === 1 ? 'spot.activeSingle' : 'spot.activePlural', {
                    count: reports.length
                  })}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {t('spot.liveNotice')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--coral)] hover:bg-[var(--coral2)] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#FF5A4E]/25 cursor-pointer transition-all active:scale-95 shrink-0"
          >
            {showAddForm ? (
              <X className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Plus className="w-4 h-4 stroke-[2.8]" />
            )}
            <span>{showAddForm ? t('spot.bannerBtnHide') : t('spot.bannerBtnOpen')}</span>
          </button>
        </div>

        {/* Report Sighting Form Card */}
        {showAddForm && (
          <form onSubmit={handleSubmit} className="report-card space-y-4">
            <div className="flex items-center pb-2.5 border-b border-[var(--line)]">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#FF5A4E]/10 text-[#FF5A4E]">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF5A4E]">
                  {t('spot.formHeader')}
                </span>
              </div>
            </div>

            {/* Row 1: Operator & Speed Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="relative" ref={operatorMenuRef}>
                <label className="flex items-center gap-1.5 font-bold text-[var(--ink)] mb-1.5">
                  <Bus className="w-3.5 h-3.5 text-[var(--teal)]" />
                  {t('spot.fleetLabel')}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsStopOpen(false);
                    setIsDirectionOpen(false);
                    setIsOperatorOpen((prev) => !prev);
                  }}
                  className="w-full h-11 rounded-xl border border-[var(--line)] bg-[var(--field)] px-3 font-semibold text-[var(--ink)] flex items-center justify-between focus:outline-none focus:border-[var(--teal)] transition-all text-left"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Bus
                      className={`w-4 h-4 shrink-0 ${
                        operator ? 'text-[var(--teal)]' : 'text-[var(--muted)]'
                      }`}
                    />
                    <span
                      className={`truncate text-xs ${
                        operator ? 'font-semibold text-[var(--ink)]' : 'font-normal text-[var(--muted)]'
                      }`}
                    >
                      {OPERATOR_FLEET_OPTIONS.find((o) => o.value === operator)?.display ||
                        t('spot.fleetPlaceholder')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {operator && (
                      <span
                        role="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOperator('');
                          setIsOperatorOpen(true);
                        }}
                        className="p-1 rounded-md text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                        title="Clear operator"
                      >
                        <X className="w-3 h-3" />
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--muted)] shrink-0 transition-transform duration-200 ${
                        isOperatorOpen ? 'rotate-180 text-[var(--teal)]' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOperatorOpen && (
                  <div
                    className="location-dropdown-menu"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      left: 0,
                      right: 0,
                      zIndex: 90,
                      maxHeight: '230px',
                      overflowY: 'auto'
                    }}
                    role="listbox"
                  >
                    <ul className="location-dropdown-list">
                      {OPERATOR_FLEET_OPTIONS.map((opt, idx) => {
                        const isSelected = operator === opt.value;
                        const isHighlighted = idx === operatorHighlightedIndex;
                        return (
                          <li
                            key={opt.value}
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setOperatorHighlightedIndex(idx)}
                            onClick={() => {
                              setOperator(opt.value);
                              setIsOperatorOpen(false);
                            }}
                            className={`location-menu-item ${isHighlighted ? 'highlighted' : ''} ${
                              isSelected ? 'selected' : ''
                            }`}
                          >
                            <Bus className="w-4 h-4 text-[var(--teal)] shrink-0 location-building-icon" />
                            <span className="location-item-text truncate">{opt.display}</span>
                            {opt.badge && <span className="location-item-badge">{opt.badge}</span>}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-1.5 font-bold text-[var(--ink)] mb-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#FFB020]" />
                  {t('spot.speedLabel')}
                </label>
                <div className="grid grid-cols-2 gap-1.5 h-11 p-1 bg-[var(--field)] rounded-xl border border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => setSpeedType('Express')}
                    className={`rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      speedType === 'Express'
                        ? 'bg-[#0B8F82] text-white shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{t('spot.speedExpress')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeedType('Local')}
                    className={`rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      speedType === 'Local'
                        ? 'bg-[#FFB020] text-[#7A4E00] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{t('spot.speedAllStop')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: At Stop & Heading Towards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="relative" ref={stopMenuRef}>
                <label className="flex items-center gap-1.5 font-bold text-[var(--ink)] mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A4E]" />
                  {t('spot.atStopLabel')}
                </label>
                <div className="w-full h-11 rounded-xl border border-[var(--line)] bg-[var(--field)] px-3 flex items-center gap-2.5 focus-within:border-[var(--teal)] transition-all">
                  <Building2 className="w-4 h-4 text-[var(--muted)] shrink-0 pointer-events-none" />
                  <input
                    id="spotted-stop"
                    name="spottedStop"
                    type="text"
                    maxLength={80}
                    value={stop}
                    onChange={(e) => {
                      setStop(e.target.value);
                      setIsStopOpen(true);
                      setIsDirectionOpen(false);
                      setIsOperatorOpen(false);
                    }}
                    onFocus={() => {
                      setIsStopOpen(true);
                      setIsDirectionOpen(false);
                      setIsOperatorOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' || e.key === 'Tab') {
                        setIsStopOpen(false);
                      }
                    }}
                    placeholder={t('spot.stopPh')}
                    className="spotted-bare-input flex-1 min-w-0 font-semibold text-xs text-[var(--ink)] placeholder-[var(--muted)] truncate"
                  />
                  {stop && (
                    <button
                      type="button"
                      onClick={() => {
                        setStop('');
                        setIsStopOpen(true);
                      }}
                      className="p-1 rounded-md text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                      title="Clear input"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {isStopOpen && (
                  <div
                    className="location-dropdown-menu"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      left: 0,
                      right: 0,
                      zIndex: 90,
                      maxHeight: '230px',
                      overflowY: 'auto'
                    }}
                    role="listbox"
                  >
                    <ul className="location-dropdown-list">
                      {filteredStopLocations.length === 0 ? (
                        <div className="location-empty-state">
                          <span>{t('spot.noStandMatch', { query: stop })}</span>
                        </div>
                      ) : (
                        filteredStopLocations.map((loc, idx) => {
                          const formatted = formatLocationDisplay(loc);
                          const isSelected = stop === loc;
                          const isHighlighted = idx === stopHighlightedIndex;
                          return (
                            <li
                              key={`stop-${loc}`}
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setStopHighlightedIndex(idx)}
                              onClick={() => {
                                setStop(loc);
                                setIsStopOpen(false);
                              }}
                              className={`location-menu-item ${isHighlighted ? 'highlighted' : ''} ${
                                isSelected ? 'selected' : ''
                              }`}
                            >
                              <Building2 className="location-building-icon" />
                              <span className="location-item-text truncate">
                                {renderHighlightedLocation(formatted, stop)}
                              </span>
                            </li>
                          );
                        })
                      )}
                    </ul>
                  </div>
                )}
              </div>

              <div className="relative" ref={directionMenuRef}>
                <label className="flex items-center gap-1.5 font-bold text-[var(--ink)] mb-1.5">
                  <Navigation className="w-3.5 h-3.5 text-[var(--teal)]" />
                  {t('spot.headingLabel')}
                </label>
                <div className="w-full h-11 rounded-xl border border-[var(--line)] bg-[var(--field)] px-3 flex items-center gap-2.5 focus-within:border-[var(--teal)] transition-all">
                  <Navigation className="w-4 h-4 text-[var(--teal)] shrink-0 pointer-events-none" />
                  <input
                    id="spotted-direction"
                    name="spottedDirection"
                    type="text"
                    maxLength={80}
                    value={direction}
                    onChange={(e) => {
                      setDirection(e.target.value);
                      setIsDirectionOpen(true);
                      setIsStopOpen(false);
                      setIsOperatorOpen(false);
                    }}
                    onFocus={() => {
                      setIsDirectionOpen(true);
                      setIsStopOpen(false);
                      setIsOperatorOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' || e.key === 'Tab') {
                        setIsDirectionOpen(false);
                      }
                    }}
                    placeholder={t('spot.destPh')}
                    className="spotted-bare-input flex-1 min-w-0 font-semibold text-xs text-[var(--ink)] placeholder-[var(--muted)] truncate"
                  />
                  {direction && (
                    <button
                      type="button"
                      onClick={() => {
                        setDirection('');
                        setIsDirectionOpen(true);
                      }}
                      className="p-1 rounded-md text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                      title="Clear input"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {isDirectionOpen && (
                  <div
                    className="location-dropdown-menu"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      left: 0,
                      right: 0,
                      zIndex: 90,
                      maxHeight: '230px',
                      overflowY: 'auto'
                    }}
                    role="listbox"
                  >
                    <ul className="location-dropdown-list">
                      {filteredDirectionLocations.length === 0 ? (
                        <div className="location-empty-state">
                          <span>{t('spot.noDestMatch', { query: direction })}</span>
                        </div>
                      ) : (
                        filteredDirectionLocations.map((loc, idx) => {
                          const cleanLoc = loc.replace(/^towards\s+/i, '');
                          const formatted = `Towards ${formatLocationDisplay(cleanLoc)}`;
                          const isSelected = direction.toLowerCase().includes(cleanLoc.toLowerCase());
                          const isHighlighted = idx === directionHighlightedIndex;
                          const searchPart = direction.replace(/^towards\s+/i, '').trim();
                          return (
                            <li
                              key={`dir-${loc}`}
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setDirectionHighlightedIndex(idx)}
                              onClick={() => {
                                setDirection(`Towards ${cleanLoc}`);
                                setIsDirectionOpen(false);
                              }}
                              className={`location-menu-item ${isHighlighted ? 'highlighted' : ''} ${
                                isSelected ? 'selected' : ''
                              }`}
                            >
                              <Navigation className="location-building-icon text-[var(--teal)]" />
                              <span className="location-item-text truncate">
                                {renderHighlightedLocation(formatted, searchPart)}
                              </span>
                            </li>
                          );
                        })
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Crowd Level */}
            <div>
              <label className="flex items-center gap-1.5 font-bold text-xs text-[var(--ink)] mb-1.5">
                <Users className="w-3.5 h-3.5 text-[#FFB020]" />
                {t('spot.crowdLabel')}
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { value: 'Low' as const, label: t('spot.crowdLow'), sub: t('spot.crowdLowSub'), color: 'emerald' },
                  { value: 'Moderate' as const, label: t('spot.crowdMed'), sub: t('spot.crowdMedSub'), color: 'amber' },
                  { value: 'Heavy Rush' as const, label: t('spot.crowdHigh'), sub: t('spot.crowdHighSub'), color: 'rose' }
                ].map((opt) => {
                  const active = crowdLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCrowdLevel(opt.value)}
                      className={`p-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                        active
                          ? opt.color === 'emerald'
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : opt.color === 'amber'
                            ? 'border-amber-500 bg-amber-500/10'
                            : 'border-rose-500 bg-rose-500/10'
                          : 'border-[var(--line)] bg-[var(--field)]'
                      }`}
                    >
                      <span className="font-bold text-[var(--ink)]">{opt.label}</span>
                      <span className="text-[10.5px] text-[var(--muted)] mt-0.5">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 4: Note */}
            <div>
              <label
                htmlFor="spotted-note"
                className="flex items-center gap-1.5 font-bold text-xs text-[var(--ink)] mb-1.5"
              >
                <MessageSquareQuote className="w-3.5 h-3.5 text-[var(--teal)]" />
                {t('spot.noteLabel')}
              </label>
              <input
                id="spotted-note"
                name="spottedNote"
                type="text"
                maxLength={140}
                placeholder={t('spot.notePlaceholder')}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                className="w-full h-11 rounded-xl border border-[var(--line)] bg-[var(--field)] px-3 text-xs font-medium text-[var(--ink)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--teal)] transition-all"
              />
            </div>

            {spamError && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{spamError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitted || !isFormValid}
              className={`w-full h-11 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                submitted
                  ? 'bg-emerald-600 text-white'
                  : isFormValid
                  ? 'bg-gradient-to-r from-[#0B8F82] to-[#08776B] text-white cursor-pointer'
                  : 'bg-[var(--line)] text-[var(--muted)] cursor-not-allowed shadow-none'
              }`}
            >
              {submitted ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-white" />
                  <span>{t('spot.submittedBtn')}</span>
                </>
              ) : !isFormValid ? (
                <>
                  <Send className="w-4 h-4 opacity-50" />
                  <span>{t('spot.submitDisabled')}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{t('spot.submitBtn')}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Sighting Feed Header */}
        <div className="head" style={{ marginTop: '24px', marginBottom: '6px' }}>
          <h2 className="disp flex items-center gap-2 text-[var(--ink)]">
            <Radio className="w-5 h-5 text-[#0B8F82] animate-pulse shrink-0" />
            <span>{t('spot.feedTitle')}</span>
          </h2>
          <span className="count">
            {t(reports.length === 1 ? 'finder.sharedCountSingle' : 'finder.sharedCountPlural', {
              count: reports.length
            })}
          </span>
        </div>

        <p className="text-xs text-[var(--muted)] mb-4 flex items-start sm:items-center gap-1.5 leading-relaxed">
          <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{t('finder.sharedNote')}</strong> {t('finder.sharedDisclaimer')}
          </span>
        </p>

        {/* Sighting List Cards */}
        <div className="list">
          {reports.length === 0 ? (
            <div className="empty" style={{ padding: '40px 16px', borderRadius: '20px' }}>
              <b>{t('spot.emptyTitle')}</b>
              <br />
              {t('spot.emptySub')}
            </div>
          ) : (
            reports.map((rpt, idx) => (
              <SharedBusCard
                key={rpt.id}
                report={rpt}
                index={idx}
                isOpen={openCardId === rpt.id}
                onToggleOpen={() => setOpenCardId((prev) => (prev === rpt.id ? null : rpt.id))}
                onDelete={handleDeleteReport}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default SpottedPage;
