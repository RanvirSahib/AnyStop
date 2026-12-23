import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PhoneCall,
  Building2,
  HelpCircle,
  AlertCircle,
  Search,
  Copy,
  Check,
  MapPin,
  Clock,
  PhoneForwarded,
  X,
  ShieldCheck
} from 'lucide-react';
import { INQUIRY_CONTACTS } from '../data/transitData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import './InquiriesPage.css';

type FilterCategory = 'all' | 'tollfree' | '24x7' | 'majha' | 'doaba' | 'malwa' | 'depot' | 'private';

const SPOTLIGHT_IDS = ['ctu-toll-free-helpline', 'punbus-central-helpline', 'prtc-central-helpline'];

export const InquiriesPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(30);

  useEffect(() => {
    setVisibleLimit(30);
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    document.title = t('title.inquiries');
  }, [t]);

  const handleCopyPhone = (phone: string, id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const spotlightHelplines = useMemo(
    () => INQUIRY_CONTACTS.filter((c) => SPOTLIGHT_IDS.includes(c.id)),
    []
  );

  const filteredContacts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return INQUIRY_CONTACTS.filter((c) => {
      if (selectedCategory === 'tollfree') {
        const isFreeOrHelpline = c.phone.startsWith('1800') || c.category === 'inquiry';
        if (!isFreeOrHelpline) return false;
      }
      if (selectedCategory === '24x7' && !c.timings?.toLowerCase().includes('24x7')) {
        return false;
      }
      if (selectedCategory === 'majha') {
        const text = `${c.title} ${c.location} ${c.notes}`.toLowerCase();
        if (
          !text.includes('majha') &&
          !text.includes('amritsar') &&
          !text.includes('pathankot') &&
          !text.includes('gurdaspur') &&
          !text.includes('tarn taran') &&
          !text.includes('batala') &&
          !text.includes('beas')
        ) {
          return false;
        }
      }
      if (selectedCategory === 'doaba') {
        const text = `${c.title} ${c.location} ${c.notes}`.toLowerCase();
        if (
          !text.includes('doaba') &&
          !text.includes('jalandhar') &&
          !text.includes('hoshiarpur') &&
          !text.includes('phagwara') &&
          !text.includes('kapurthala') &&
          !text.includes('nawanshahr') &&
          !text.includes('sbs nagar')
        ) {
          return false;
        }
      }
      if (selectedCategory === 'malwa') {
        const text = `${c.title} ${c.location} ${c.notes}`.toLowerCase();
        if (
          !text.includes('malwa') &&
          !text.includes('ludhiana') &&
          !text.includes('patiala') &&
          !text.includes('bathinda') &&
          !text.includes('moga') &&
          !text.includes('firozpur') &&
          !text.includes('faridkot') &&
          !text.includes('chandigarh') &&
          !text.includes('kharar') &&
          !text.includes('morinda') &&
          !text.includes('ropar') &&
          !text.includes('sangrur') &&
          !text.includes('barnala') &&
          !text.includes('mansa') &&
          !text.includes('muktsar') &&
          !text.includes('fazilka') &&
          !text.includes('fatehgarh') &&
          !text.includes('malerkotla')
        ) {
          return false;
        }
      }
      if (selectedCategory === 'depot' && c.category !== 'depot') {
        return false;
      }
      if (selectedCategory === 'private' && c.category !== 'private') {
        return false;
      }

      if (!q) return true;
      const searchableText = `${c.title} ${c.location} ${c.phone} ${c.displayPhone} ${c.notes} ${c.timings || ''} ${c.category}`.toLowerCase();
      return searchableText.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="inquiries-page">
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

          <div className="anystop-hero-kick">{t('inq.kicker')}</div>
          <h1>
            {t('inq.titlePre')}<br />
            <em>{t('inq.titleEm')}</em>
          </h1>
          <p>
            {t('inq.subtitle')}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="wrap pb-12">
        {/* Highlighted Toll-Free & Central Helplines */}
        <section className="helpline-grid" aria-label="State and toll-free helplines">
          {spotlightHelplines.map((item) => {
            const isTollFree = item.phone.startsWith('1800');
            const isCopied = copiedId === `spot-${item.id}`;
            const shortTitle = isTollFree
              ? t('inq.ctuTitle')
              : item.id === 'punbus-central-helpline'
              ? t('inq.punbusTitle')
              : t('inq.prtcTitle');
            const shortMeta = isTollFree
              ? t('inq.ctuSub')
              : item.id === 'punbus-central-helpline'
              ? t('inq.punbusSub')
              : t('inq.prtcSub');
            const eyebrowText = isTollFree
              ? t('inq.badgeTollFree')
              : item.id === 'punbus-central-helpline'
              ? t('inq.badgeCentral')
              : t('inq.badgePrtc');

            return (
              <article
                key={item.id}
                className={`helpline-card ${isTollFree ? 'is-tollfree' : 'is-central'}`}
              >
                <div className="helpline-head">
                  <div className={`helpline-eyebrow ${isTollFree ? 'tollfree' : 'central'}`}>
                    {isTollFree ? (
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                    ) : (
                      <PhoneCall className="w-3.5 h-3.5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
                    )}
                    <span>{eyebrowText}</span>
                  </div>

                  <div className="helpline-title-block">
                    <h3 className="helpline-title">{shortTitle}</h3>
                    <p className="helpline-meta">{shortMeta}</p>
                  </div>
                </div>

                <div className="helpline-bottom">
                  <div className="helpline-dial-box">
                    <span className="helpline-number">
                      {item.displayPhone.replace(' (Toll-Free)', '')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleCopyPhone(item.phone, `spot-${item.id}`, e)}
                      className={`copy-btn ${isCopied ? 'copied' : ''}`}
                      title={t('inq.copyBtn')}
                      aria-label={`Copy ${shortTitle} number`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{t('inq.copiedBtn')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t('inq.copyBtn')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={`tel:${item.phone}`}
                    className={`helpline-call-btn ${isTollFree ? 'tollfree' : ''}`}
                  >
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    <span>{isTollFree ? t('inq.callFreeBtn') : t('inq.callDeskBtn')}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </section>

        {/* Search & Region Filter Panel */}
        <section className="search-panel" aria-label="Search bus stand numbers">
          <div className="inquiry-search-wrapper">
            <Search className="inquiry-search-icon" />
            <input
              id="inquiries-search-input"
              name="inquiriesSearch"
              type="text"
              maxLength={80}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('inq.searchPlaceholder')}
              className="inquiry-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 w-6 h-6 rounded-full bg-[#DFD2C4] dark:bg-[#342E5A] text-[#6B6585] dark:text-[#A9A2C8] flex items-center justify-center hover:text-[#231F3D] dark:hover:text-white transition-all"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="chips-row" role="group" aria-label="Filter inquiries by region or type">
            {[
              ['all', t('inq.chipAll', { count: INQUIRY_CONTACTS.length })],
              ['tollfree', t('inq.chipTollFree')],
              ['24x7', t('inq.chip24x7')],
              ['majha', t('inq.chipMajha')],
              ['doaba', t('inq.chipDoaba')],
              ['malwa', t('inq.chipMalwa')],
              ['depot', t('inq.chipDepot')],
              ['private', t('inq.chipPrivate')]
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="chip-btn"
                aria-pressed={selectedCategory === key}
                onClick={() => setSelectedCategory(key as FilterCategory)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Results Count Header */}
        <div className="results-bar">
          <h2>{t('inq.dirTitle')}</h2>
          <span className="results-count">
            {t(filteredContacts.length === 1 ? 'inq.showingSingle' : 'inq.showingPlural', {
              count: filteredContacts.length
            })}
          </span>
        </div>

        {/* Contacts Grid */}
        {filteredContacts.length > 0 ? (
          <>
          <div className="contacts-grid">
            {filteredContacts.slice(0, visibleLimit).map((contact) => {
              const is24x7 = contact.timings?.toLowerCase().includes('24x7') ?? false;
              const isTollFree = contact.phone.startsWith('1800');
              const isPrivate = contact.category === 'private';
              const isCopied = copiedId === contact.id;

              return (
                <article
                  key={contact.id}
                  className={`contact-card ${
                    isTollFree ? 'is-tollfree' : is24x7 ? 'is-24x7' : isPrivate ? 'is-private' : ''
                  }`}
                >
                  <div className="contact-card-head">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="contact-card-icon">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <h3 className="font-display font-extrabold text-[15.5px] leading-snug text-[var(--ink)]">
                        {contact.title}
                      </h3>
                    </div>
                  </div>

                  <div className="contact-card-body">
                    <div className="contact-meta-list">
                      <div className="contact-meta-row">
                        <MapPin className="w-3.5 h-3.5 text-[var(--coral)] shrink-0 mt-0.5" />
                        <span>{contact.location}</span>
                      </div>
                      {(isTollFree || is24x7 || contact.timings || isPrivate) && (
                        <div className="contact-meta-row">
                          <Clock
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              isTollFree || is24x7
                                ? 'text-[#0B8F82] dark:text-[#4DE0CF]'
                                : 'text-[var(--muted)]'
                            }`}
                          />
                          <span
                            className={
                              isTollFree || is24x7
                                ? 'font-semibold text-[#0B8F82] dark:text-[#4DE0CF]'
                                : 'font-medium text-[var(--ink)]/85'
                            }
                          >
                            {isTollFree
                              ? t('inq.timingsTollFree24')
                              : is24x7
                              ? t('inq.timingsOpen24')
                              : contact.timings}
                            {isPrivate && !contact.timings ? t('inq.timingsPrivate') : ''}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="contact-notes">{contact.notes}</p>
                  </div>

                  <div className="contact-actions">
                    <span className="phone-number-text truncate">
                      {contact.displayPhone.replace(' (Toll-Free)', '')}
                    </span>

                    <div className="footer-btn-group">
                      <button
                        type="button"
                        onClick={(e) => handleCopyPhone(contact.phone, contact.id, e)}
                        title="Copy phone number"
                        aria-label={`Copy phone number for ${contact.title}`}
                        className={`copy-btn ${isCopied ? 'copied' : ''}`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{t('inq.copiedBtn')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t('inq.copyBtn')}</span>
                          </>
                        )}
                      </button>

                      <a href={`tel:${contact.phone}`} className="call-btn">
                        <PhoneForwarded className="w-3.5 h-3.5" />
                        <span>{t('inq.callBtn')}</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredContacts.length > visibleLimit && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-5 mb-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 40)}
                className="px-5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] hover:border-[var(--coral)] cursor-pointer shadow-sm"
              >
                Show {Math.min(40, filteredContacts.length - visibleLimit)} more helplines ({filteredContacts.length - visibleLimit} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleLimit(filteredContacts.length)}
                className="px-4 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--field)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Show all {filteredContacts.length}
              </button>
            </div>
          )}
          </>
        ) : (
          <div className="text-center py-12 px-4 rounded-2xl bg-[var(--surface)] border-2 border-dashed border-[var(--line)] space-y-3">
            <div className="w-12 h-12 rounded-full bg-[var(--field)] text-[var(--muted)] flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">
                {t('inq.emptyTitle')}
              </h3>
              <p className="text-xs text-[var(--muted)] mt-1 max-w-xs mx-auto">
                {t('inq.emptySub', { query: searchQuery })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--teal)] text-white text-xs font-bold shadow cursor-pointer"
            >
              {t('inq.resetBtn')}
            </button>
          </div>
        )}

        {/* Helpful Info Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[var(--ink)]">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{t('inq.tipHighwayTitle')}</span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              {t('inq.tipHighwayDesc')}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[var(--ink)]">
              <HelpCircle className="w-4 h-4 text-[var(--coral)] shrink-0" />
              <span>{t('inq.tipConductorTitle')}</span>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              {t('inq.tipConductorDesc')}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InquiriesPage;
