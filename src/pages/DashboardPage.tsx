/**
 * DashboardPage - Shows learning analytics and progress tracking.
 */
import React from 'react';
import { useCardStore } from '../store/card-store';
import { AnalyticsCharts } from '../components/dashboard/AnalyticsCharts';

export function DashboardPage() {
  const { cards, progress, sessions, initialized } = useCardStore();

  if (!initialized) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--color-text)]">Dashboard</h2>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Track your learning progress and study activity
        </p>
      </div>

      <AnalyticsCharts
        progress={progress}
        sessions={sessions}
        totalCards={cards.length}
      />
    </div>
  );
}
