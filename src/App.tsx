/**
 * App - Root component with routing configuration.
 * Code-split by route/feature for optimized bundle size.
 */
import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { useCardStore } from './store/card-store';
import { useSettingsStore } from './store/settings-store';

// Lazy load pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const StudyPage = lazy(() => import('./pages/StudyPage').then((m) => ({ default: m.StudyPage })));
const CardManagementPage = lazy(() =>
  import('./pages/CardManagementPage').then((m) => ({ default: m.CardManagementPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const SettingsPage = lazy(() =>
  import('./components/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

/** Loading fallback for lazy-loaded routes */
function PageLoader() {
  return (
    <div className="flex items-center justify-center py-12">
      <div
        className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full"
        role="status"
      >
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
}

/**
 * Root app component.
 * Initializes stores on mount and sets up routing.
 */
interface AppProps {
  onMounted?: () => void;
}

export default function App({ onMounted }: AppProps) {
  const initializeCards = useCardStore((state) => state.initialize);
  const initializeSettings = useSettingsStore((state) => state.initialize);

  useEffect(() => {
    initializeCards();
    initializeSettings();
  }, [initializeCards, initializeSettings]);

  // Signal that React has successfully rendered (removes loading indicator)
  useEffect(() => {
    onMounted?.();
  }, [onMounted]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<PageLoader />}>
                <HomePage />
              </Suspense>
            }
          />
          <Route
            path="/study"
            element={
              <Suspense fallback={<PageLoader />}>
                <StudyPage />
              </Suspense>
            }
          />
          <Route
            path="/cards"
            element={
              <Suspense fallback={<PageLoader />}>
                <CardManagementPage />
              </Suspense>
            }
          />
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="/settings"
            element={
              <Suspense fallback={<PageLoader />}>
                <SettingsPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
