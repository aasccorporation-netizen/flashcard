/**
 * ReviewMode - Standard flashcard review mode.
 * Simple flip-through interface with progress tracking.
 * Pedagogical design: Free review allows students to self-pace
 * and focus on cards they find challenging.
 */
import React, { useState, useCallback } from 'react';
import type { FlashCard as FlashCardType } from '../../types';
import { FlashCard } from '../cards/FlashCard';
import { ProgressBar } from '../ui/ProgressBar';

interface ReviewModeProps {
  cards: FlashCardType[];
  onComplete: (reviewed: number) => void;
  onExit: () => void;
}

export function ReviewMode({ cards, onComplete, onExit }: ReviewModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCards, setReviewedCards] = useState(0);

  const currentCard = cards[currentIndex];
  const progress = cards.length > 0 ? (currentIndex / cards.length) * 100 : 0;

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
    if (!isFlipped) {
      // Increment reviewed count when card is flipped to answer side
      setReviewedCards((prev) => Math.max(prev, currentIndex + 1));
    }
  }, [isFlipped, currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  }, [currentIndex, cards.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const handleComplete = useCallback(() => {
    onComplete(reviewedCards);
  }, [onComplete, reviewedCards]);

  if (!currentCard) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-[var(--color-text-secondary)]">No cards to review</p>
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
          ← Exit Review
        </button>
        <span className="text-sm text-[var(--color-text-secondary)]">
          Card {currentIndex + 1} of {cards.length}
        </span>
        {currentIndex === cards.length - 1 && isFlipped && (
          <button
            onClick={handleComplete}
            className="px-4 py-2 bg-[var(--color-success)] text-white rounded-lg text-sm font-medium
              hover:opacity-90 transition-opacity"
          >
            Complete Session
          </button>
        )}
      </div>

      {/* Progress bar */}
      <ProgressBar value={progress} label="Review Progress" size="sm" />

      {/* Card */}
      <FlashCard
        card={currentCard}
        isFlipped={isFlipped}
        onFlip={handleFlip}
        onNext={handleNext}
        onPrev={handlePrev}
      />
    </div>
  );
}
