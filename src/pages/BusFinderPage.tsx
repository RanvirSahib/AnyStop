import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Radio, AlertCircle, Calendar } from 'lucide-react';
import { FilterState, SpottedReport, ComputedTrip } from '../types/transit';
import { STOPS, BUS_SERVICES } from '../data/transitData';
import { getMatchingTrips, getCurrentMinutes, formatJourneyDate, getTodayDateString, isValidLocation, areLocationsSame, resolveStopsForLocation } from '../utils/transitEngine';
import { loadSpottedReports, saveSpottedReports } from '../utils/spottedStorage';
import { Header } from '../components/Header';
import { SearchSection } from '../components/SearchSection';
import { BusCard } from '../components/BusCard';
import { SharedBusCard } from '../components/SharedBusCard';
import { UpcomingBookingModal } from '../components/UpcomingBookingModal';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export const BusFinderPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, isLoadingAuth } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { lang, t } = useLanguage();

  useEffect(() => {
    document.title = t('title.buses');
  }, [t]);

  // Auth Protection Gate: only redirect if finished loading and unauthenticated
  useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isLoadingAuth, isAuthenticated, navigate]);

  // Current clock time updated every 30s
  const [currentMinutes, setCurrentMinutes] = useState<number>(getCurrentMinutes());

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) {
        setCurrentMinutes(getCurrentMinutes());
      }
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const [searchParams] = useSearchParams();
  const qFrom = searchParams.get('from') || '';
  const qTo = searchParams.get('to') || '';
  const qDate = searchParams.get('date') || getTodayDateString();

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    from: qFrom,
    to: qTo,
    journeyDate: qDate,
    timeFilter: "all",
    typeFilter: "any",
    ownerFilter: "any",
    acFilter: "any",
    openCardKey: null
  });

  useEffect(() => {
    const newFrom = searchParams.get('from');
    const newTo = searchParams.get('to');
    const newDate = searchParams.get('date');
    if (newFrom || newTo || newDate) {
      setFilters(prev => ({
        ...prev,
        from: newFrom !== null ? newFrom : prev.from,
        to: newTo !== null ? newTo : prev.to,
        journeyDate: newDate !== null ? newDate : prev.journeyDate,
        openCardKey: null
      }));
    }
  }, [searchParams]);

  // Booking modal state & incremental list rendering to avoid mounting 60-150+ DOM cards at once
  const [bookingTrip, setBookingTrip] = useState<ComputedTrip | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(24);

  useEffect(() => {
    setVisibleLimit(24);
  }, [filters.from, filters.to, filters.journeyDate, filters.timeFilter, filters.typeFilter, filters.ownerFilter, filters.acFilter]);

  const handleToggleCard = useCallback((cardKey: string) => {
    setFilters(prev => ({
      ...prev,
      openCardKey: prev.openCardKey === cardKey ? null : cardKey
    }));
  }, []);

  const handleBookOnline = useCallback((selectedTrip: ComputedTrip) => {
    setBookingTrip(selectedTrip);
  }, []);

  // Spotted reports shared with /spotted page via localStorage
  const [spottedReports, setSpottedReports] = useState<SpottedReport[]>(() => loadSpottedReports());

  const openSpottedPage = () => {
    const stopParam = filters.from.trim();
    navigate(stopParam ? `/spotted?stop=${encodeURIComponent(stopParam)}` : '/spotted');
  };

  const handleDeleteReport = (reportId: string) => {
    setSpottedReports(prev => {
      const updated = prev.filter(r => r.id !== reportId);
      saveSpottedReports(updated);
      return updated;
    });
  };

  // Valid stops or city groups check
  const isFromValid = isValidLocation(filters.from, STOPS);
  const isToValid = isValidLocation(filters.to, STOPS);
  const areStopsValid = isFromValid && isToValid && !areLocationsSame(filters.from, filters.to);

  // Trips calculation memoized for performance
  const trips = useMemo(() => {
    return areStopsValid
      ? getMatchingTrips(BUS_SERVICES, filters, currentMinutes)
      : [];
  }, [areStopsValid, filters, currentMinutes]);

  const visibleTrips = useMemo(() => {
    return trips.slice(0, visibleLimit);
  }, [trips, visibleLimit]);

  // Open shared bus card tracking
  const [openSharedId, setOpenSharedId] = useState<string | null>(null);

  const normalizeStopName = (name: string): string => {
    if (!name || typeof name !== 'string') return '';
    return name
      .toLowerCase()
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\b(bus stand|isbt|central|stand|depot)\b/gi, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  };

  const isStopMatch = (target: string, query: string): boolean => {
    if (!target || !query || typeof target !== 'string' || typeof query !== 'string') return false;
    const nTarget = normalizeStopName(target);
    const nQuery = normalizeStopName(query);
    if (!nTarget || !nQuery) return false;
    return nTarget.includes(nQuery) || nQuery.includes(nTarget);
  };

  // Relevant shared buses strictly linked to the chosen corridor
  const relevantSpotted = useMemo(() => {
    if (!areStopsValid) return [];

    const resolvedFromStops = resolveStopsForLocation(filters.from, STOPS);
    const resolvedToStops = resolveStopsForLocation(filters.to, STOPS);
    const primaryFrom = resolvedFromStops[0] || filters.from;
    const primaryTo = resolvedToStops[0] || filters.to;
    const fromIdx = STOPS.indexOf(primaryFrom);
    const toIdx = STOPS.indexOf(primaryTo);
    let corridorStops: string[] = [];

    if (fromIdx !== -1 && toIdx !== -1) {
      const start = Math.min(fromIdx, toIdx);
      const end = Math.max(fromIdx, toIdx);
      corridorStops = Array.from(new Set([...resolvedFromStops, ...STOPS.slice(start, end + 1), ...resolvedToStops]));
    } else {
      corridorStops = Array.from(new Set([...resolvedFromStops, ...resolvedToStops]));
    }

    return spottedReports.filter(r => {
      if (filters.acFilter && filters.acFilter !== 'any') {
        const isAcClass = (cls?: string) => cls === 'HVAC' || cls === 'HVAC Semi-Deluxe' || cls === 'Volvo AC';
        const busClass = r.busClass || ((r.operator && (r.operator.includes('Volvo') || r.operator.includes('Orbit'))) ? 'Volvo AC' : 'Ordinary');
        if (filters.acFilter === 'ac' && !isAcClass(busClass)) return false;
        if (filters.acFilter === 'non-ac' && isAcClass(busClass)) return false;
      }

      const matchExactUserFrom = resolvedFromStops.some(s => isStopMatch(r.stop, s)) || isStopMatch(r.stop, filters.from);
      const matchExactUserTo = resolvedToStops.some(s => isStopMatch(r.direction, s)) || isStopMatch(r.direction, filters.to);

      if (matchExactUserFrom && matchExactUserTo) return true;

      const stopInCorridor = corridorStops.some(s => isStopMatch(r.stop, s));
      const destInCorridor = corridorStops.some(s => isStopMatch(r.direction, s));

      return stopInCorridor && destInCorridor;
    });
  }, [spottedReports, filters.from, filters.to, filters.acFilter, areStopsValid]);

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#FAF4ED] dark:bg-[#15122D]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[var(--coral)] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-[var(--muted)]">{t('finder.loading')}</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Hero Header */}
      <Header
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenInquiries={() => navigate('/inquiries')}
        onOpenSpottedFeed={openSpottedPage}
        spottedCount={spottedReports.length}
        currentUser={currentUser}
        onNavigateProfile={() => navigate('/profile')}
        onNavigateContact={() => navigate('/contact')}
      />

      {/* Main Content */}
      <main className="wrap">
        {/* Search Section */}
        <SearchSection
          from={filters.from}
          to={filters.to}
          stops={STOPS}
          journeyDate={filters.journeyDate}
          timeFilter={filters.timeFilter}
          typeFilter={filters.typeFilter}
          ownerFilter={filters.ownerFilter}
          acFilter={filters.acFilter}
          onChangeFrom={(from) => setFilters(prev => ({ ...prev, from, openCardKey: null }))}
          onChangeTo={(to) => setFilters(prev => ({ ...prev, to, openCardKey: null }))}
          onChangeJourneyDate={(journeyDate) => setFilters(prev => ({ ...prev, journeyDate, openCardKey: null }))}
          onSwap={() => setFilters(prev => ({ ...prev, from: prev.to, to: prev.from, openCardKey: null }))}
          onSelectTrip={(from, to) => setFilters(prev => ({ ...prev, from, to, openCardKey: null }))}
          onChangeTimeFilter={(timeFilter) => setFilters(prev => ({ ...prev, timeFilter, openCardKey: null }))}
          onChangeTypeFilter={(typeFilter) => setFilters(prev => ({ ...prev, typeFilter, openCardKey: null }))}
          onChangeOwnerFilter={(ownerFilter) => setFilters(prev => ({ ...prev, ownerFilter, openCardKey: null }))}
          onChangeAcFilter={(acFilter) => setFilters(prev => ({ ...prev, acFilter, openCardKey: null }))}
        />

        {/* Community Spotted Prompt Banner */}
        {areStopsValid && trips.length > 0 && relevantSpotted.length === 0 && (
          <aside className="spotted-callout-banner" aria-label="Spotted bus community tip">
            <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
              <div className="spotted-callout-beacon shrink-0">
                <Radio className="w-4 h-4 text-[var(--teal)] animate-pulse" />
              </div>
              <p className="spotted-callout-text">
                {t('finder.calloutPrefix')}{' '}
                <button
                  type="button"
                  onClick={openSpottedPage}
                  className="spotted-callout-inline-pill"
                  title={t('header.spottedTitle')}
                >
                  <Radio className="w-3 h-3 text-[var(--teal)]" />
                  <span>{t('nav.spotted')}</span>
                </button>{' '}
                {t('finder.calloutSuffix')}
              </p>
            </div>
            <button
              type="button"
              onClick={openSpottedPage}
              className="spotted-callout-action-btn"
            >
              {t('finder.shareBusBtn')}
            </button>
          </aside>
        )}

        {/* User Shared Buses Matching the Selected Route */}
        {relevantSpotted.length > 0 && (
          <div className="mb-6">
            <div className="head" style={{ marginBottom: '6px' }}>
              <h2 className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-[var(--teal)] animate-pulse shrink-0" />
                <span>{t('finder.sharedHeader', { from: filters.from, to: filters.to })}</span>
              </h2>
              <span className="count">
                {t(
                  relevantSpotted.length === 1 ? 'finder.sharedCountSingle' : 'finder.sharedCountPlural',
                  { count: relevantSpotted.length }
                )}
              </span>
            </div>
            {/* User-reported disclaimer notice */}
            <p className="text-xs text-[var(--muted)] mb-3.5 flex items-start sm:items-center gap-1.5 leading-relaxed">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>{t('finder.sharedNote')}</strong> {t('finder.sharedDisclaimer')}
              </span>
            </p>
            <div className="list">
              {relevantSpotted.map((report, idx) => (
                <SharedBusCard
                  key={`shared-corridor-${report.id}`}
                  report={report}
                  index={idx}
                  isOpen={openSharedId === report.id}
                  onToggleOpen={() => setOpenSharedId(prev => prev === report.id ? null : report.id)}
                  userFrom={filters.from}
                  userTo={filters.to}
                  onDelete={handleDeleteReport}
                />
              ))}
            </div>
          </div>
        )}

        {/* Results Header */}
        <div className="head">
          <div>
            <h2 id="title">
              {areStopsValid ? `${filters.from} → ${filters.to}` : t('finder.busesHeading')}
            </h2>
            {areStopsValid && (
              <p className="text-[11.5px] text-[var(--muted)] mt-1 flex items-center gap-1.5 font-medium flex-wrap">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span>{t('finder.timetableTag')}</span>
                <span className="text-[var(--line)] hidden sm:inline">•</span>
                <span className="inline-flex items-center gap-1 text-[var(--ink)] font-bold bg-[var(--surface)] px-2 py-0.5 rounded-md border border-[var(--line)] text-xs shadow-sm">
                  <Calendar className="w-3.5 h-3.5 text-[var(--coral)]" />
                  <span>{formatJourneyDate(filters.journeyDate, lang, t('search.today'), t('search.tomorrow'))}</span>
                </span>
              </p>
            )}
          </div>
          <span className="count" id="count">
            {areStopsValid &&
              t(trips.length === 1 ? 'finder.busCountSingle' : 'finder.busCountPlural', {
                count: trips.length
              })}
          </span>
        </div>

        {/* Results List */}
        <div className="list" id="list" aria-live="polite">
          {!areStopsValid ? (
            <div>
              <div className="empty">
                <b>{t('finder.emptyPromptBold')}</b>
                <br />
                {t('finder.emptyPromptSub')}
                <p className="mt-3 text-xs text-[var(--muted)] flex items-center justify-center gap-1.5 flex-wrap">
                  <span>{t('finder.waitingPrefix')}</span>
                  <button
                    type="button"
                    onClick={openSpottedPage}
                    className="font-bold text-[var(--teal)] underline hover:opacity-80 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Radio className="w-3 h-3" />
                    {t('nav.spotted')}
                  </button>
                </p>
              </div>
            </div>
          ) : trips.length > 0 ? (
            <>
              {visibleTrips.map((trip, idx) => {
                const cardKey = trip.id;
                const isOpen = filters.openCardKey === cardKey;
                return (
                  <BusCard
                    key={cardKey}
                    index={idx}
                    trip={trip}
                    userFrom={filters.from}
                    userTo={filters.to}
                    isOpen={isOpen}
                    onToggleOpen={handleToggleCard}
                    onBookOnline={handleBookOnline}
                  />
                );
              })}

              {trips.length > visibleLimit && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2 pb-1">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(prev => prev + 30)}
                    className="px-5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] hover:border-[var(--coral)] cursor-pointer shadow-sm"
                  >
                    Show {Math.min(30, trips.length - visibleLimit)} more buses ({trips.length - visibleLimit} remaining)
                  </button>
                  {trips.length - visibleLimit > 30 && (
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(trips.length)}
                      className="px-4 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--field)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      Show all {trips.length}
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="empty">
              <b>{t('finder.emptyTitle')}</b>
              <br />
              {t('finder.emptySub')}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="!mt-10 border-t border-white/10 bg-[#171333] !py-5 transition-colors">
        <div className="wrap flex flex-col gap-3.5 text-[#BDB5DD]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-col items-center sm:items-start gap-1">
              <div onClick={() => navigate('/')} className="cursor-pointer" title="Return to Landing Page">
                <AnyStopLogo variant="navbar" height="32px" />
              </div>
              <span className="text-xs font-medium text-[#BDB5DD] text-center sm:text-left">
                {t('finder.footerSub')}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 text-xs font-semibold text-[#F4F0FF]">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-3 py-1.5 rounded-full border border-white/12 bg-white/6 text-[#F4F0FF] hover:bg-white/14 hover:border-white/25 hover:text-[var(--sun)] cursor-pointer transition-all"
              >
                {t('nav.contact')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/privacy')}
                className="px-3 py-1.5 rounded-full border border-white/12 bg-white/6 text-[#F4F0FF] hover:bg-white/14 hover:border-white/25 hover:text-[var(--sun)] cursor-pointer transition-all"
              >
                {t('nav.privacy')}
              </button>
            </div>
          </div>
          <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#BDB5DD]">
            <span>{t('finder.footerBrand')}</span>
            <span>
              {t('finder.designedBy')}{' '}
              <a
                href="https://pocketsitestudio.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[var(--coral)] font-medium transition-colors"
              >
                PocketSite Studio
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Upcoming Online Booking Modal */}
      <UpcomingBookingModal
        isOpen={Boolean(bookingTrip)}
        onClose={() => setBookingTrip(null)}
        trip={bookingTrip}
        from={filters.from}
        to={filters.to}
        journeyDate={filters.journeyDate}
      />

      {/* PWA Install Prompt */}
      <PWAInstallBanner />
    </>
  );
};

export default BusFinderPage;
