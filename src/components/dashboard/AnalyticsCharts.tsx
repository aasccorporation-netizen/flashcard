/**
 * AnalyticsCharts - Dashboard components for progress visualization.
 * Pedagogical design: Visual progress tracking supports motivation
 * and goal-setting (metacognition).
 */
import React from 'react';
import type { CardProgress, StudySession } from '../../types';
import { ProgressBar } from '../ui/ProgressBar';

interface AnalyticsChartsProps {
  progress: Record<string, CardProgress>;
  sessions: StudySession[];
  totalCards: number;
}

/**
 * Dashboard with key learning metrics.
 * Shows mastery levels, study streaks, and review history.
 */
export function AnalyticsCharts({ progress, sessions, totalCards }: AnalyticsChartsProps) {
  const progressValues = Object.values(progress);
  const totalReviewed = progressValues.length;
  const averageMastery =
    progressValues.length > 0
      ? Math.round(
          progressValues.reduce((sum, p) => sum + p.mastery, 0) / progressValues.length,
        )
      : 0;

  const bestStreak = Math.max(...progressValues.map((p) => p.bestStreak), 0);

  const totalReviews = sessions.reduce((sum, s) => sum + s.cardsReviewed, 0);
  const totalCorrect = sessions.reduce((sum, s) => sum + s.cardsCorrect, 0);
  const overallAccuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0;

  // Mastery distribution
  const masteryLevels = {
    excellent: progressValues.filter((p) => p.mastery >= 80).length,
    good: progressValues.filter((p) => p.mastery >= 60 && p.mastery < 80).length,
    fair: progressValues.filter((p) => p.mastery >= 40 && p.mastery < 60).length,
    needsWork: progressValues.filter((p) => p.mastery < 40).length,
  };

  // Recent sessions (last 7 days)
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  const recentSessions = sessions.filter((s) => new Date(s.date) >= lastWeek);

  return (
    <div className="space-y-6">
      {/* Overview cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Cards Reviewed</p>
          <p className="text-2xl font-bold text-[var(--color-text)] mt-1">{totalReviewed}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            of {totalCards} total
          </p>
        </div>

        <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Average Mastery</p>
          <p className="text-2xl font-bold text-[var(--color-text)] mt-1">{averageMastery}%</p>
          <ProgressBar value={averageMastery} size="sm" />
        </div>

        <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Best Streak</p>
          <p className="text-2xl font-bold text-[var(--color-primary)] mt-1">{bestStreak}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">correct in a row</p>
        </div>

        <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Accuracy</p>
          <p className="text-2xl font-bold text-[var(--color-success)] mt-1">{overallAccuracy}%</p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            {totalCorrect} / {totalReviews} correct
          </p>
        </div>
      </div>

      {/* Mastery distribution */}
      <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
        <h3 className="font-semibold text-[var(--color-text)] mb-3">Mastery Distribution</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-24 text-sm text-[var(--color-text-secondary)]">Excellent (80%+)</span>
            <ProgressBar
              value={totalReviewed > 0 ? (masteryLevels.excellent / totalReviewed) * 100 : 0}
              size="sm"
              color="success"
            />
            <span className="text-sm text-[var(--color-text)] w-8">{masteryLevels.excellent}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-24 text-sm text-[var(--color-text-secondary)]">Good (60-79%)</span>
            <ProgressBar
              value={totalReviewed > 0 ? (masteryLevels.good / totalReviewed) * 100 : 0}
              size="sm"
              color="primary"
            />
            <span className="text-sm text-[var(--color-text)] w-8">{masteryLevels.good}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-24 text-sm text-[var(--color-text-secondary)]">Fair (40-59%)</span>
            <ProgressBar
              value={totalReviewed > 0 ? (masteryLevels.fair / totalReviewed) * 100 : 0}
              size="sm"
              color="warning"
            />
            <span className="text-sm text-[var(--color-text)] w-8">{masteryLevels.fair}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-24 text-sm text-[var(--color-text-secondary)]">Needs Work (&lt;40%)</span>
            <ProgressBar
              value={totalReviewed > 0 ? (masteryLevels.needsWork / totalReviewed) * 100 : 0}
              size="sm"
              color="error"
            />
            <span className="text-sm text-[var(--color-text)] w-8">{masteryLevels.needsWork}</span>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
        <h3 className="font-semibold text-[var(--color-text)] mb-3">Recent Activity</h3>
        {recentSessions.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">
            No study sessions in the last 7 days. Start studying to see your activity!
          </p>
        ) : (
          <div className="space-y-2">
            {recentSessions.slice(-10).reverse().map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between text-sm py-2 border-b border-[var(--color-border)] last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[var(--color-text-secondary)]">
                    {new Date(session.date).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <span className="capitalize text-[var(--color-text)]">{session.mode.replace('-', ' ')}</span>
                </div>
                <span className="text-[var(--color-text-secondary)]">
                  {session.cardsCorrect}/{session.cardsReviewed} correct
                  {session.durationMinutes > 0 && ` • ${session.durationMinutes}m`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Low mastery cards alert */}
      {masteryLevels.needsWork > 0 && (
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl">
          <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
            📚 You have {masteryLevels.needsWork} card{masteryLevels.needsWork > 1 ? 's' : ''} that need{masteryLevels.needsWork === 1 ? 's' : ''} more practice
          </p>
          <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
            Focus on these cards to improve your mastery!
          </p>
        </div>
      )}
    </div>
  );
}
