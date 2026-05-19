/**
 * StudyPage - Main study interface that renders the selected study mode.
 * Uses URL search params to determine mode: ?mode=review|quiz|spaced-repetition
 */
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { StudyMode, ConfidenceRating } from '../types';
import { useCardStore } from '../store/card-store';
import { useStudyStore } from '../store/study-store';
import { useSettingsStore } from '../store/settings-store';
import { ReviewMode } from '../components/study/ReviewMode';
import { QuizMode } from '../components/study/QuizMode';
import { SpacedRepetitionMode } from '../components/study/SpacedRepetitionMode';
import { Button } from '../components/ui/Button';

export function StudyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode') as StudyMode | null;
  const [activeMode, setActiveMode] = useState<StudyMode | null>(modeParam);
  const [sessionComplete, setSessionComplete] = useState<{
    reviewed: number;
    correct: number;
  } | null>(null);

  const { cards, schedule, initialized, recordReview } = useCardStore();
  const { settings } = useSettingsStore();
  const studyStore = useStudyStore();

  // Get cards for the session
  const sessionCards = useMemo(() => {
    if (activeMode === 'spaced-repetition') {
      // For spaced repetition, get cards that are due or new
      const now = new Date();
      const dueCards = cards.filter((card) => {
        const entry = schedule[card.id];
        if (!entry) return true; // New card
        return new Date(entry.nextReviewDate) <= now;
      });
      return dueCards.slice(0, settings.cardsPerSession);
    }
    // For review and quiz, just get all cards up to the session limit
    return cards.slice(0, settings.cardsPerSession);
  }, [cards, schedule, activeMode, settings.cardsPerSession]);

  const handleStartSession = (mode: StudyMode) => {
    setActiveMode(mode);
    setSessionComplete(null);
  };

  const handleComplete = (reviewed: number, correct?: number) => {
    const sessionData = studyStore.endSession();
    useCardStore.getState().addSession({
      mode: activeMode || 'review',
      cardsReviewed: reviewed,
      cardsCorrect: correct ?? sessionData.correct,
      durationMinutes: Math.round((Date.now() - (studyStore.sessionStart ?? Date.now())) / 60000),
    });
    setSessionComplete({ reviewed, correct: correct ?? sessionData.correct });
    studyStore.reset();
  };

  const handleRate = (cardId: string, rating: ConfidenceRating) => {
    recordReview(cardId, rating);
    studyStore.rateCard(rating);
  };

  if (!initialized) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (sessionComplete) {
    const accuracy =
      sessionComplete.reviewed > 0
        ? Math.round((sessionComplete.correct / sessionComplete.reviewed) * 100)
        : 0;

    return (
      <div className="max-w-lg mx-auto text-center py-12 space-y-6">
        <div className="text-6xl">{accuracy >= 80 ? '🎉' : accuracy >= 50 ? '👍' : '💪'}</div>
        <h2 className="text-2xl font-bold text-[var(--color-text)]">Session Complete!</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
            <p className="text-2xl font-bold text-[var(--color-text)]">{sessionComplete.reviewed}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">Reviewed</p>
          </div>
          <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
            <p className="text-2xl font-bold text-[var(--color-success)]">{sessionComplete.correct}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">Correct</p>
          </div>
          <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
            <p className="text-2xl font-bold text-[var(--color-primary)]">{accuracy}%</p>
            <p className="text-sm text-[var(--color-text-secondary)]">Accuracy</p>
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => setActiveMode(null)}>Study Again</Button>
          <Button variant="ghost" onClick={() => setSearchParams({})}>
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  if (activeMode) {
    switch (activeMode) {
      case 'review':
        return (
          <ReviewMode
            cards={sessionCards}
            onComplete={(reviewed) => handleComplete(reviewed)}
            onExit={() => setActiveMode(null)}
          />
        );
      case 'quiz':
        return (
          <QuizMode
            cards={sessionCards}
            onComplete={(correct, total) => handleComplete(total, correct)}
            onExit={() => setActiveMode(null)}
          />
        );
      case 'spaced-repetition': {
        const handleSRComplete = (reviewed: number) => handleComplete(reviewed);
        return (
          <SpacedRepetitionMode
            cards={sessionCards}
            onRate={handleRate}
            onComplete={handleSRComplete}
            onExit={() => setActiveMode(null)}
          />
        );
      }
    }
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-lg text-[var(--color-text-secondary)]">
          No cards yet! Load sample data or create your own cards.
        </p>
        <Button onClick={() => useCardStore.getState().loadSampleData()}>
          Load Sample Cards
        </Button>
      </div>
    );
  }

  // Mode selection screen
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold text-[var(--color-text)]">Study Mode</h2>
        <p className="mt-2 text-[var(--color-text-secondary)]">
          {sessionCards.length} cards available for this session
        </p>
      </div>

      <div className="grid gap-4">
        <ModeCard
          icon="👀"
          title="Review Mode"
          description="Flip through cards at your own pace. See the question, think of the answer, then flip to check."
          features={['Self-paced review', 'Navigation controls', 'Progress tracking']}
          onClick={() => handleStartSession('review')}
        />
        <ModeCard
          icon="✍️"
          title="Quiz Mode"
          description="Type your answer and get instant feedback. Tests active recall more effectively."
          features={['Typed answer input', 'Instant feedback', 'Score tracking']}
          onClick={() => handleStartSession('quiz')}
        />
        <ModeCard
          icon="🧠"
          title="Spaced Repetition"
          description="Rate your confidence after each card. The SM-2 algorithm optimizes review timing."
          features={['Confidence rating (0-5)', 'SM-2 algorithm', 'Optimal review scheduling']}
          onClick={() => handleStartSession('spaced-repetition')}
        />
      </div>
    </div>
  );
}

function ModeCard({
  icon,
  title,
  description,
  features,
  onClick,
}: {
  icon: string;
  title: string;
  description: string;
  features: string[];
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-start gap-4 p-6 bg-[var(--color-bg)] border-2 border-[var(--color-border)]
        rounded-2xl hover:border-[var(--color-primary)] hover:shadow-lg
        transition-all text-left group"
    >
      <span className="text-3xl flex-shrink-0">{icon}</span>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-[var(--color-text)]
          group-hover:text-[var(--color-primary)] transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">{description}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {features.map((f) => (
            <span
              key={f}
              className="text-xs px-2 py-1 rounded-full bg-[var(--color-bg-secondary)]
                text-[var(--color-text-secondary)]"
            >
              {f}
            </span>
          ))}
        </div>
      </div>
      <span className="text-[var(--color-primary)] flex-shrink-0 mt-2">→</span>
    </button>
  );
}
