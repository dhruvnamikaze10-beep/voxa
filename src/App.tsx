import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider, useAppState } from './store/AppStore';
import AppShell from './components/AppShell';
import AchievementToasts from './components/AchievementToasts';
import Onboarding from './pages/Onboarding';
import Learn from './pages/Learn';
import Practice from './pages/Practice';
import Leaderboard from './pages/Leaderboard';
import Shop from './pages/Shop';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Guide from './pages/Guide';
import SessionPage from './pages/SessionPage';
import TalkPage from './pages/TalkPage';
import StorageNotice from './components/StorageNotice';
import ErrorBoundary from './components/ErrorBoundary';
import Words from './pages/Words';
import Letters from './pages/Letters';
import Sounds from './pages/Sounds';
import Shadow from './pages/Shadow';
import Stories from './pages/Stories';

// The AI chat pulls in the Anthropic SDK: load it only when opened.
const Chat = lazy(() => import('./pages/Chat'));

function RequireOnboarded({ children }: { children: ReactNode }) {
  const { onboarded, activeCourse } = useAppState();
  if (!onboarded || !activeCourse) return <Navigate to="/welcome" replace />;
  return <>{children}</>;
}

/** Applies the light/dark theme to <html>, following the device when set to "system". */
function ThemeSync() {
  const { theme } = useAppState().settings;
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0c1420' : '#1e7bf2');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
  return null;
}

function Home() {
  const { onboarded } = useAppState();
  return <Navigate to={onboarded ? '/learn' : '/welcome'} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
    <AppStoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/welcome" element={<Onboarding />} />

          {/* Tabbed screens inside the navigation shell */}
          <Route
            element={
              <RequireOnboarded>
                <AppShell />
              </RequireOnboarded>
            }
          >
            <Route path="/learn" element={<Learn />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/chat" element={<Suspense fallback={<p className="muted">Loading chat…</p>}><Chat /></Suspense>} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/guide/:unitId" element={<Guide />} />
            <Route path="/words" element={<Words />} />
            <Route path="/letters" element={<Letters />} />
            <Route path="/sounds" element={<Sounds />} />
            <Route path="/sounds/:contrastId" element={<Sounds />} />
            <Route path="/shadow" element={<Shadow />} />
            <Route path="/stories" element={<Stories />} />
            <Route path="/stories/:storyId" element={<Stories />} />
          </Route>

          {/* Full-screen learning flows */}
          <Route path="/lesson/:nodeId" element={<RequireOnboarded><SessionPage /></RequireOnboarded>} />
          <Route path="/practice/:mode" element={<RequireOnboarded><SessionPage /></RequireOnboarded>} />
          <Route path="/talk/:unitId" element={<RequireOnboarded><TalkPage /></RequireOnboarded>} />

          <Route path="*" element={<Home />} />
        </Routes>
        <AchievementToasts />
        <StorageNotice />
        <ThemeSync />
      </BrowserRouter>
    </AppStoreProvider>
    </ErrorBoundary>
  );
}
