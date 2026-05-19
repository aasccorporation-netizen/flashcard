/**
 * AppLayout - Main layout wrapper with responsive navigation.
 * Adapts to age group settings for appropriate spacing and sizing.
 */
import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Navigation } from './Navigation';
import { useSettingsStore } from '../../store/settings-store';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { settings, initialize } = useSettingsStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Set age group and accessibility attributes on root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-age-group', settings.ageGroup);
    root.classList.toggle('font-dyslexic', settings.dyslexiaFont);
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('reduced-motion', settings.reducedMotion);
    root.classList.toggle('dark', settings.darkMode);
  }, [settings]);

  return (
    <div className="min-h-screen flex">
      <Navigation isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header with menu button */}
        <header className="lg:hidden flex items-center gap-4 p-4 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-[var(--color-text-secondary)]
              hover:bg-[var(--color-bg-secondary)] transition-colors"
            aria-label="Open navigation menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold text-[var(--color-primary)]">
            📚 Flashcard App
          </h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
