import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { BusFinderPage } from './pages/BusFinderPage';
import { ProfilePage } from './pages/ProfilePage';
import { ContactPage } from './pages/ContactPage';
import { InquiriesPage } from './pages/InquiriesPage';
import { SpottedPage } from './pages/SpottedPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { registerNativeBackButton } from './utils/nativeApp';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [transitionStage, setTransitionStage] = useState<'fade-in' | 'fade-out'>('fade-in');
  const [isNavigating, setIsNavigating] = useState(false);

  // Native Android hardware/gesture back button handling
  useEffect(() => {
    const unregister = registerNativeBackButton(() => {
      // 1. Check if any open modal/dialog has a close button and dismiss it first
      const openModalCloseBtn = document.querySelector<HTMLButtonElement>(
        'button[aria-label="Close modal"], button[aria-label="Close calendar"], .custom-calendar-close-btn'
      );
      if (openModalCloseBtn) {
        openModalCloseBtn.click();
        return true; // handled modal dismissal
      }
      return false; // proceed to route history back
    });
    return unregister;
  }, []);

  useEffect(() => {
    if (location.pathname !== displayLocation.pathname) {
      setIsNavigating(true);
      setTransitionStage('fade-out');

      let enterTimer: ReturnType<typeof setTimeout>;
      const exitTimer = setTimeout(() => {
        setDisplayLocation(location);
        setTransitionStage('fade-in');
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

        enterTimer = setTimeout(() => {
          setIsNavigating(false);
        }, 200);
      }, 100);

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(enterTimer);
      };
    }
  }, [location, displayLocation.pathname]);

  return (
    <>
      {isNavigating && <div className="anystop-route-progress" aria-hidden="true" />}
      <div className={`anystop-page-stage ${transitionStage}`} key={displayLocation.pathname}>
        <Routes location={displayLocation}>
          {/* 1. Landing Page */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<Navigate to="/" replace />} />

          {/* 2. Boarding Pass Login Page */}
          <Route path="/login" element={<LoginPage />} />

          {/* 3. Punjab Bus Finder Page */}
          <Route path="/buses" element={<BusFinderPage />} />
          <Route path="/finder" element={<Navigate to="/buses" replace />} />

          {/* 4. Passenger Profile Page */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/account" element={<Navigate to="/profile" replace />} />

          {/* 5. Contact Us Page */}
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/contact-us" element={<Navigate to="/contact" replace />} />

          {/* 6. Bus Stand Free Helpline & Inquiry Directory Page */}
          <Route path="/inquiries" element={<InquiriesPage />} />
          <Route path="/helplines" element={<Navigate to="/inquiries" replace />} />

          {/* 7. Live Spotted Bus Feed Page */}
          <Route path="/spotted" element={<SpottedPage />} />
          <Route path="/live" element={<Navigate to="/spotted" replace />} />

          {/* 8. Privacy Policy Page */}
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />

          {/* Wildcard / Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <AnimatedRoutes />
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;

