/**
 * HomePage - Landing page with welcome message and quick start options.
 * Adapts content based on age group settings.
 */
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCardStore } from '../store/card-store';
import { useSettingsStore } from '../store/settings-store';
import { Button } from '../components/ui/Button';

export function HomePage() {
  const navigate = useNavigate();
  const store = useCardStore();
  // Defensive: ensure cards is always an array
  const cards = Array.isArray(store.cards) ? store.cards : [];
  const { sampleLoaded, loadSampleData, initialized } = store;
  const { settings } = useSettingsStore();

  useEffect(() => {
    if (initialized && !sampleLoaded && cards.length === 0) {
      loadSampleData();
    }
  }, [initialized, sampleLoaded, cards.length, loadSampleData]);

  const getWelcomeMessage = () => {
    switch (settings.ageGroup) {
      case 'elementary':
        return {
          title: 'Welcome to Flashcards! 🌟',
          subtitle: 'Let\'s learn something new today!',
        };
      case 'middle':
        return {
          title: 'Ready to Study? 📚',
          subtitle: 'Pick a subject and start reviewing',
        };
      case 'high':
        return {
          title: 'Study Dashboard 🎓',
          subtitle: `${cards.length} cards available for review`,
        };
    }
  };

  const welcome = getWelcomeMessage();

  if (!initialized) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Welcome section */}
      <div className="text-center py-8">
        <h2 className="text-3xl lg:text-4xl font-bold text-[var(--color-text)]">
          {welcome.title}
        </h2>
        <p className="mt-2 text-lg text-[var(--color-text-secondary)]">
          {welcome.subtitle}
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <button
          onClick={() => navigate('/study')}
          className="p-6 bg-[var(--color-bg)] border-2 border-[var(--color-border)]
            rounded-2xl hover:border-[var(--color-primary)] hover:shadow-lg
            transition-all text-left group"
        >
          <span className="text-3xl">🃏</span>
          <h3 className="mt-3 text-lg font-semibold text-[var(--color-text)]
            group-hover:text-[var(--color-primary)] transition-colors">
            Study Now
          </h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Review flashcards in your preferred mode
          </p>
        </button>

        <button
          onClick={() => navigate('/cards')}
          className="p-6 bg-[var(--color-bg)] border-2 border-[var(--color-border)]
            rounded-2xl hover:border-[var(--color-primary)] hover:shadow-lg
            transition-all text-left group"
        >
          <span className="text-3xl">📝</span>
          <h3 className="mt-3 text-lg font-semibold text-[var(--color-text)]
            group-hover:text-[var(--color-primary)] transition-colors">
            Manage Cards
          </h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Create, edit, or import flashcards
          </p>
        </button>

        <button
          onClick={() => navigate('/dashboard')}
          className="p-6 bg-[var(--color-bg)] border-2 border-[var(--color-border)]
            rounded-2xl hover:border-[var(--color-primary)] hover:shadow-lg
            transition-all text-left group"
        >
          <span className="text-3xl">📊</span>
          <h3 className="mt-3 text-lg font-semibold text-[var(--color-text)]
            group-hover:text-[var(--color-primary)] transition-colors">
            View Progress
          </h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Check your mastery and stats
          </p>
        </button>
      </div>

      {/* Stats overview */}
      <div className="p-6 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
        <h3 className="font-semibold text-[var(--color-text)] mb-4">Your Library</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-[var(--color-primary)]">{cards.length}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">Total Cards</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--color-primary)]">
              {[...new Set(cards.map((c) => c.subject))].length}
            </p>
            <p className="text-sm text-[var(--color-text-secondary)]">Subjects</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--color-primary)]">
              {[...new Set(cards.map((c) => c.ageGroup))].length}
            </p>
            <p className="text-sm text-[var(--color-text-secondary)]">Grade Levels</p>
          </div>
        </div>
      </div>

      {/* Study mode quick select */}
      <div className="p-6 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl">
        <h3 className="font-semibold text-[var(--color-text)] mb-4">Choose Study Mode</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/study?mode=review')}
            className="flex-col py-6 h-auto"
          >
            <span className="text-2xl">👀</span>
            <span className="mt-2 font-medium">Review Mode</span>
            <span className="text-xs text-[var(--color-text-secondary)] mt-1">
              Flip through cards at your own pace
            </span>
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/study?mode=quiz')}
            className="flex-col py-6 h-auto"
          >
            <span className="text-2xl">✍️</span>
            <span className="mt-2 font-medium">Quiz Mode</span>
            <span className="text-xs text-[var(--color-text-secondary)] mt-1">
              Type answers and get instant feedback
            </span>
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/study?mode=spaced-repetition')}
            className="flex-col py-6 h-auto"
          >
            <span className="text-2xl">🧠</span>
            <span className="mt-2 font-medium">Spaced Repetition</span>
            <span className="text-xs text-[var(--color-text-secondary)] mt-1">
              Optimize review timing for long-term retention
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
