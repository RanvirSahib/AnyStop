import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Mail, Clock, Bus, MapPin, Lightbulb, AlertCircle, Building2, Copy, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AnyStopLogo } from '../components/AnyStopLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import './ContactPage.css';

const TOPICS: Array<{ label: string }> = [
  { label: 'Wrong timing' },
  { label: 'Add a stop or route' },
  { label: 'Suggestion' },
  { label: 'Partnership' },
  { label: 'Something else' }
];

export const ContactPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t('title.contact');
  }, [t]);

  const [selectedTopic, setSelectedTopic] = useState<number>(0);
  const [name, setName] = useState<string>(currentUser?.name || '');
  const [email, setEmail] = useState<string>(currentUser?.phoneOrEmail?.includes('@') ? currentUser.phoneOrEmail : '');
  const [message, setMessage] = useState<string>('');

  const [nameError, setNameError] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<boolean>(false);
  const [messageError, setMessageError] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSent, setIsSent] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const buildMailtoHref = (
    topicLabel: string,
    senderName: string,
    senderEmail: string,
    msgText: string
  ) => {
    const subject = encodeURIComponent(`[AnyStop Contact] ${topicLabel} from ${senderName || 'Traveller'}`);
    const body = encodeURIComponent(
      `Topic: ${topicLabel}\nName: ${senderName || 'Traveller'}\nReply Email: ${senderEmail || 'N/A'}\n\nMessage:\n${msgText}`
    );
    return `mailto:support.anystop@gmail.com?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText('support.anystop@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const isNameInvalid = trimmedName.length < 2;
    const isEmailInvalid = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail);
    const isMessageInvalid = trimmedMessage.length < 10;

    setNameError(isNameInvalid);
    setEmailError(isEmailInvalid);
    setMessageError(isMessageInvalid);

    if (isNameInvalid || isEmailInvalid || isMessageInvalid) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    // Save feedback message locally so it is never lost
    try {
      const stored = localStorage.getItem('anystop_feedback_messages');
      const messages = stored ? JSON.parse(stored) : [];
      messages.unshift({
        id: `msg_${Date.now()}`,
        topic: TOPICS[selectedTopic].label,
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('anystop_feedback_messages', JSON.stringify(messages.slice(0, 50)));
    } catch {
      // Ignore quota errors
    }

    // Wait for real FormSubmit delivery confirmation (takes ~10-20s over SMTP relay)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('https://formsubmit.co/ajax/support.anystop@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        keepalive: true,
        signal: controller.signal,
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          _replyto: trimmedEmail,
          topic: TOPICS[selectedTopic].label,
          message: trimmedMessage,
          _subject: `[AnyStop Contact] ${TOPICS[selectedTopic].label} from ${trimmedName}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { success?: boolean | string; message?: string }
        | null;

      const accepted =
        response.ok && (data?.success === true || data?.success === 'true');

      if (!accepted) {
        const rawMsg = data?.message || `Mail relay returned HTTP ${response.status}.`;
        setSubmitError(
          rawMsg.toLowerCase().includes('activation')
            ? 'FormSubmit requires one-time activation in support.anystop@gmail.com (check Inbox/Spam), or use your Email App below.'
            : `${rawMsg} You can still send directly via your Email App below.`
        );
        return;
      }

      setIsSent(true);
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      setSubmitError(
        isAbort
          ? 'The mail server took too long to respond. Please retry or send directly via your Email App below.'
          : 'Could not reach the mail relay (network unavailable or blocked by browser shield). Please send directly via your Email App below.'
      );
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setIsSent(false);
    setSubmitError(null);
    setMessage('');
    setNameError(false);
    setEmailError(false);
    setMessageError(false);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const firstName = name.trim().split(/\s+/)[0] || 'Traveller';

  return (
    <div className="contact-page">
      {/* Hero Header */}
      <header className="hero">
        <div className="wrap">
          <div className="top">
            <div
              className="logo"
              onClick={() => navigate('/buses')}
              title="Go to AnyStop Bus Finder"
            >
              <AnyStopLogo variant="navbar" animated={true} className="contact-brand-logo" />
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
                  className="hide"
                  onClick={() => navigate('/login')}
                >
                  {t('landing.navLogin')}
                </button>
              )}

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleDarkMode}
                className="tbtn shrink-0 theme-toggle-btn"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-200" />}
              </button>
            </nav>
          </div>

          <div className="anystop-hero-kick">{t('contact.kicker')}</div>
          <h1>
            {t('contact.titlePre')}<br />
            <em>{t('contact.titleEm')}</em>
          </h1>
          <p>
            {t('contact.subtitle')}
          </p>
        </div>

        {/* Animated Flying Paper Plane Path */}
        <svg className="plane" viewBox="0 0 520 150" aria-hidden="true">
          <path
            className="tr"
            d="M10 130 C140 140 200 20 330 60 S470 30 500 20"
            fill="none"
            stroke="#FF8A7A"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <g>
            <path d="M-14 -9 L14 0 L-14 9 L-8 0Z" fill="#FFB020" />
            <animateMotion
              dur="4.5s"
              repeatCount="indefinite"
              rotate="auto"
              path="M10 130 C140 140 200 20 330 60 S470 30 500 20"
            />
          </g>
        </svg>
      </header>

      {/* Main Grid Content */}
      <main className="wrap">
        <div className="grid">
          {/* Left Column: Direct Support & Guide Cards */}
          <div className="info">
            <div className="ic ic-primary" onClick={handleCopyEmail} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCopyEmail(e as any); }} title="Click to copy email address">
              <div className="ic-head">
                <span className="ic-kicker">Direct Support</span>
                <span className="ic-copy-pill">
                  {copiedEmail ? <Check size={12} strokeWidth={2.5} /> : <Copy size={12} strokeWidth={2.2} />}
                  {copiedEmail ? 'Copied' : 'Copy'}
                </span>
              </div>
              <div className="ic-row">
                <span className="ic-icon" aria-hidden="true">
                  <Mail size={19} strokeWidth={2.1} />
                </span>
                <div>
                  <b>Email us</b>
                  <a
                    href="mailto:support.anystop@gmail.com"
                    onClick={(e) => e.stopPropagation()}
                    className="ic-email-link"
                  >
                    support.anystop@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="ic">
              <div className="ic-head">
                <span className="ic-kicker">Response Window</span>
              </div>
              <div className="ic-row">
                <span className="ic-icon ic-icon-amber" aria-hidden="true">
                  <Clock size={19} strokeWidth={2.1} />
                </span>
                <div>
                  <b>Reply time</b>
                  <p className="ic-desc">We aim to review and reply within 1–2 working days.</p>
                </div>
              </div>
            </div>

            <div className="ic ic-tip">
              <div className="ic-head">
                <span className="ic-kicker">Timing Help</span>
              </div>
              <div className="ic-row">
                <span className="ic-icon ic-icon-teal" aria-hidden="true">
                  <Bus size={19} strokeWidth={2.1} />
                </span>
                <div>
                  <b>Reporting a wrong timing?</b>
                  <p className="ic-desc">Include these three details so we can verify faster:</p>
                </div>
              </div>
              <ul className="ic-checklist">
                <li>Starting stop &amp; destination</li>
                <li>Operator (PRTC, Punbus, CTU, or private)</li>
                <li>Scheduled vs. actual departure time</li>
              </ul>
              <div className="ic-foot">
                <span>Need a depot phone number?</span>
                <button type="button" className="ic-foot-link" onClick={() => navigate('/inquiries')}>
                  Open Inquiries
                  <ArrowRight size={13} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Message Card */}
          <div className={`card ${isSent ? 'sent' : ''}`} id="card">
            <div className="form">
              <div className="card-head">
                <div>
                  <h2>Send a message</h2>
                  <p className="sub">It takes under a minute.</p>
                </div>
                <span className="card-badge">Under 1 min</span>
              </div>

              <span className="lbl">{t('contact.askLabel')}</span>
              <div className="pills">
                {[
                  { Icon: Clock, label: t('contact.topic1') },
                  { Icon: MapPin, label: t('contact.topic2') },
                  { Icon: Lightbulb, label: t('contact.topic3') },
                  { Icon: AlertCircle, label: t('contact.topic4') },
                  { Icon: Building2, label: t('contact.topic5') }
                ].map(({ Icon, label }, i) => (
                  <button
                    key={i}
                    type="button"
                    className="pill"
                    aria-pressed={selectedTopic === i}
                    onClick={() => setSelectedTopic(i)}
                  >
                    <Icon size={14} strokeWidth={2.2} className="pill-ico" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="two">
                  <label className={`fl ${nameError ? 'bad' : ''}`} htmlFor="contact-name">
                    <span className="lbl">{t('contact.nameUpper')}</span>
                    <input
                      id="contact-name"
                      name="name"
                      className="inp"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (nameError) setNameError(false);
                      }}
                      autoComplete="name"
                      placeholder="Your name"
                      maxLength={60}
                    />
                    <div className="msg">Please enter your name.</div>
                  </label>

                  <label className={`fl ${emailError ? 'bad' : ''}`} htmlFor="contact-email">
                    <span className="lbl">{t('contact.emailUpper')}</span>
                    <input
                      id="contact-email"
                      name="email"
                      className="inp"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(false);
                      }}
                      autoComplete="email"
                      placeholder="you@example.com"
                      maxLength={80}
                    />
                    <div className="msg">Enter a valid email address so we can reply.</div>
                  </label>
                </div>

                <label className={`fl ${messageError ? 'bad' : ''}`} htmlFor="contact-message">
                  <span className="lbl">{t('contact.msgUpper')}</span>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="inp"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (messageError) setMessageError(false);
                    }}
                    maxLength={600}
                    placeholder="Tell us what you saw, what timing was wrong, or what you'd like to suggest…"
                  />
                  <div className="msg">Please write at least 10 characters so we can understand your request.</div>
                </label>

                <div className="cnt">
                  <span>{message.length}</span>/600
                </div>

                {submitError && (
                  <div className="contact-error-banner" role="alert">
                    <div className="contact-error-text">
                      <AlertCircle size={16} strokeWidth={2.2} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                    <a
                      href={buildMailtoHref(
                        TOPICS[selectedTopic].label,
                        name.trim(),
                        email.trim(),
                        message.trim()
                      )}
                      className="contact-mailto-btn"
                    >
                      <Mail size={14} strokeWidth={2.2} aria-hidden="true" />
                      <span>Send via Email App</span>
                    </a>
                  </div>
                )}

                <button className="send" type="submit" disabled={isSubmitting}>
                  <span>{isSubmitting ? t('contact.submittingBtn') : t('contact.submitBtn')}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 2 11 13" />
                    <path d="M22 2 15 22l-4-9-9-4z" />
                  </svg>
                </button>
              </form>
            </div>

            {/* Success / Done Overlay */}
            <div className="done" aria-live="polite">
              <svg className="done-check" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="44" />
                <path d="M30 52l14 14 27-30" />
              </svg>
              <h2>Message forwarded to support!</h2>
              <p>
                Thanks, <strong>{firstName}</strong>. Your message has been sent directly to <strong>support.anystop@gmail.com</strong>.
                Our transit desk will reply to <strong>{email.trim() || 'your email'}</strong> within 1–2 working days.
              </p>
              <div className="row">
                <button type="button" className="p" onClick={() => navigate('/buses')}>
                  <span>{t('contact.backToFinder')}</span>
                </button>
                <button type="button" onClick={handleResetForm}>
                  <span>Write another</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="faq">
          <h2>{t('contact.faqTitle')}</h2>

          <details>
            <summary>How do I report a wrong bus timing?</summary>
            <p>
              Choose "Wrong timing", then mention both your starting stop and destination, the bus operator (PRTC, Punbus, CTU, or private fleet), and the scheduled departure time vs. what actually ran.
            </p>
          </details>

          <details>
            <summary>Can you add my local stop or village bypass?</summary>
            <p>
              Yes! Choose "Add a stop or route" and tell us the exact chowk, bypass flyover, or bus stop name along with the routes or bus operators that halt there.
            </p>
          </details>

          <details>
            <summary>Do you sell or cancel tickets?</summary>
            <p>
              No. AnyStop is an independent highway transit intelligence timetable for unreserved stage carriage buses. Stage carriage tickets are bought directly on board from the conductor; for Volvo services that support online booking, we redirect you to the operator's official portal.
            </p>
          </details>
        </div>
      </main>

      {/* Footer */}
      <footer>
        <div className="wrap">
          <span>{t('contact.footerCopy')}</span>
          <div>
            <button type="button" onClick={handleBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ArrowLeft size={13} aria-hidden="true" />
              {t('nav.back')}
            </button>
            <button type="button" onClick={() => navigate('/')}>{t('nav.home')}</button>
            <button type="button" onClick={() => navigate('/buses')}>{t('nav.findBus')}</button>
            <button type="button" onClick={() => navigate('/privacy')}>{t('nav.privacy')}</button>
            <button type="button" onClick={() => navigate('/profile')}>Profile</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;

