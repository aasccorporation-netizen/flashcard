/**
 * SpacedRepetitionMode - Study mode using SM-2 algorithm.
 * After revealing the answer, users rate their confidence (0-5).
 * Pedagogical rationale: Self-assessment of confidence promotes metacognition
 * and the SM-2 algorithm optimizes review timing for long-term retention.
 */
import React, { useState, useCallback } from 'react';
import type { FlashCard as FlashCardType, ConfidenceRating } from '../../types';
import { FlashCard } from '../cards/FlashCard';
import { ProgressBar } from '../ui/ProgressBar';
import { Button } from '../ui/Button';

interface SpacedRepetitionModeProps {
  cards: FlashCardType[];
  onRate: (cardId: string, rating: ConfidenceRating) => void;
  onComplete: (reviewed: number) => void;
  onExit: () => void;
}

const ratingButtons: { value: ConfidenceRating; label: string; emoji: string; description: string }[] = [
  { value: 0, label: 'Blackout', emoji: '😵', description: 'Completely forgot' },
  { value: 1, label: 'Forgot', emoji: '😅', description: 'Incorrect but remembered after' },
  { value: 2, label: 'Familiar', emoji: '🤔', description: 'Felt familiar but incorrect' },
  { value: 3, label: 'Difficult', emoji: '😊', description: 'Correct with difficulty' },
  { value: 4, label: 'Good', emoji: '👍', description: 'Correct after hesitation' },
  { value: 5, label: 'Perfect', emoji: '🌟', description: 'Perfect recall' },
];

/**
 * Spaced repetition mode with confidence rating.
 * Uses the SM-2 algorithm for scheduling reviews.
 */
export function SpacedRepetitionMode({
  cards,
  onRate,
  onComplete,
  onExit,
}: SpacedRepetitionModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [rated, setRated] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const currentCard = cards[currentIndex];
  const progress = cards.length > 0 ? ((currentIndex) / cards.length) * 100 : 0;

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleRate = useCallback(
    (rating: ConfidenceRating) => {
      if (!currentCard || rated) return;
      onRate(currentCard.id, rating);
      setRated(true);
      setReviewedCount((prev) => prev + 1);
    },
    [currentCard, rated, onRate],
  );

  const handleNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
      setRated(false);
    } else {
      onComplete(reviewedCount);
    }
  }, [currentIndex, cards.length, reviewedCount, onComplete]);

  if (!currentCard) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-[var(--color-text-secondary)]">No cards due for review</p>
        <button
          onClick={onExit}
          className="mt-4 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onExit}
          className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
        >
          ← Exit
        </button>
        <span className="text-sm text-[var(--color-text-secondary)]">
          Review {currentIndex + 1} of {cards.length}
        </span>
      </div>

      {/* Progress bar */}
      <ProgressBar value={progress} label="Session Progress" size="sm" />

      {/* Card */}
      <FlashCard
        card={currentCard}
        isFlipped={isFlipped}
        onFlip={handleFlip}
        showBadges={false}
      />

      {/* Confidence rating (shown after flip) */}
      {isFlipped && !rated && (
        <div className="max-w-xl mx-auto animate-fade-in">
          <p className="text-center text-sm font-medium text-[var(--color-text-secondary)] mb-3">
            How well did you know this?
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ratingButtons.map((btn) => (
              <button
                key={btn.value}
                onClick={() => handleRate(btn.value)}
                className="flex flex-col items-center gap-1 p-3 rounded-xl border-2 border-[var(--color-border)]
                  hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)]/5
                  transition-all duration-200"
                title={btn.description}
                aria-label={`Rate: ${btn.label} - ${btn.description}`}
              >
                <span className="text-xl">{btn.emoji}</span>
                <span className="text-[10px] font-medium text-[var(--color-text-secondary)] text-center leading-tight">
                  {btn.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Next button (shown after rating) */}
      {rated && (
        <div className="text-center animate-fade-in">
          <Button onClick={handleNext} size="lg">
            {currentIndex < cards.length - 1 ? 'Next Card →' : 'Complete Session'}
          </Button>
        </div>
      )}
    </div>
  );
}
