/**
 * FlashCard - Interactive flashcard with 3D flip animation.
 * Supports click/tap/spacebar to flip, swipe navigation, and keyboard access.
 * Pedagogical design: The physical act of flipping a card to reveal the answer
 * implements active recall - a key evidence-based learning strategy.
 */
import React, { useCallback } from 'react';
import type { FlashCard as FlashCardType } from '../../types';
import { SubjectBadge, DifficultyBadge, AgeGroupBadge } from '../ui/Badge';
import { useFlashcardInteraction } from '../../hooks/use-flashcard-interaction';

interface FlashCardProps {
  card: FlashCardType;
  isFlipped: boolean;
  onFlip: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  showBadges?: boolean;
  children?: React.ReactNode;
}

/**
 * Flashcard with 3D CSS flip animation.
 * The front shows the question/prompt, the back shows the answer/explanation.
 */
export function FlashCard({
  card,
  isFlipped,
  onFlip,
  onNext,
  onPrev,
  showBadges = true,
  children,
}: FlashCardProps) {
  const { handleFlip, handleSwipe, swipeOffset, isAnimating } =
    useFlashcardInteraction(isFlipped, { onFlip });

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      const startX = touch.clientX;
      const element = e.currentTarget;

      const handleTouchEnd = (endEvent: TouchEvent) => {
        const endTouch = endEvent.changedTouches[0];
        const diff = endTouch.clientX - startX;
        if (Math.abs(diff) > 80) {
          handleSwipe(diff > 0 ? 'right' : 'left');
        }
        element.removeEventListener('touchend', handleTouchEnd);
      };

      element.addEventListener('touchend', handleTouchEnd, { once: true });
    },
    [handleSwipe],
  );

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Keyboard hint */}
      <p className="sr-only">
        Press Space to flip the card. Use left/right arrow keys to navigate.
      </p>

      <div
        className="perspective cursor-pointer select-none"
        onClick={handleFlip}
        onTouchStart={handleTouchStart}
        style={{ touchAction: 'pan-y' }}
        role="button"
        tabIndex={0}
        aria-label={
          isFlipped ? `Answer: ${card.back}. Press to flip back.` : `Question: ${card.front}. Press to flip.`
        }
        aria-pressed={isFlipped}
      >
        <div
          className={`
            relative w-full min-h-[300px] preserve-3d
            transition-transform duration-[600ms] ease-in-out
            ${isFlipped ? 'rotate-y-180' : ''}
            ${isAnimating ? 'pointer-events-none' : ''}
            ${swipeOffset !== 0 ? 'opacity-0' : ''}
          `}
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : swipeOffset !== 0
              ? `translateX(${swipeOffset}%)`
              : 'rotateY(0deg)',
            opacity: swipeOffset !== 0 ? 0 : 1,
          }}
        >
          {/* Front of card - Question */}
          <div
            className={`
              absolute inset-0 backface-hidden
              bg-[var(--color-bg)] border-2 border-[var(--color-border)]
              rounded-2xl shadow-lg p-6 flex flex-col
              ${isAnimating ? 'pointer-events-none' : ''}
            `}
          >
            <div className="flex-1 flex items-center justify-center">
              <p className="text-xl lg:text-2xl font-medium text-center text-[var(--color-text)]">
                {card.front}
              </p>
            </div>

            {showBadges && (
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                <SubjectBadge subject={card.subject} />
                <DifficultyBadge difficulty={card.difficulty} />
                <AgeGroupBadge ageGroup={card.ageGroup} />
              </div>
            )}

            {card.hint && (
              <p className="mt-2 text-sm text-[var(--color-text-secondary)] text-center italic">
                💡 {card.hint}
              </p>
            )}

            <p className="mt-3 text-xs text-[var(--color-text-secondary)] text-center">
              Tap or press Space to reveal answer
            </p>
          </div>

          {/* Back of card - Answer */}
          <div
            className={`
              absolute inset-0 backface-hidden rotate-y-180
              bg-[var(--color-primary)]/5 border-2 border-[var(--color-primary)]
              rounded-2xl shadow-lg p-6 flex flex-col
              ${isAnimating ? 'pointer-events-none' : ''}
            `}
          >
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-medium text-[var(--color-primary)] mb-2">
                  Answer
                </p>
                <p className="text-xl lg:text-2xl font-medium text-[var(--color-text)]">
                  {card.back}
                </p>
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>

      {/* Navigation buttons */}
      {(onPrev || onNext) && (
        <div className="flex justify-center gap-4 mt-4">
          {onPrev && (
            <button
              onClick={(e) => { e.stopPropagation(); onPrev(); }}
              className="p-2 rounded-lg bg-[var(--color-bg-secondary)]
                hover:bg-[var(--color-border)] transition-colors"
              aria-label="Previous card"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {onFlip && (
            <button
              onClick={(e) => { e.stopPropagation(); handleFlip(); }}
              className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white
                hover:opacity-90 transition-opacity text-sm font-medium"
              aria-label={isFlipped ? 'Show question' : 'Show answer'}
            >
              {isFlipped ? 'Show Question' : 'Show Answer'}
            </button>
          )}
          {onNext && (
            <button
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className="p-2 rounded-lg bg-[var(--color-bg-secondary)]
                hover:bg-[var(--color-border)] transition-colors"
              aria-label="Next card"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
