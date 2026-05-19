/**
 * Custom hook for flashcard interaction logic.
 * Handles 3D flip animation, swipe navigation, and keyboard controls.
 */
import { useState, useCallback } from 'react';

interface FlashcardInteractionOptions {
  onFlip?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
}

interface FlashcardInteraction {
  isFlipped: boolean;
  isAnimating: boolean;
  flipDirection: 'forward' | 'backward';
  handleFlip: () => void;
  handleSwipe: (direction: 'left' | 'right') => void;
  swipeOffset: number;
  resetSwipe: () => void;
  flipButtonProps: {
    onClick: () => void;
    'aria-label': string;
    'aria-pressed': boolean;
  };
}

/**
 * useFlashcardInteraction - Manages flip animation and swipe gestures.
 * Provides accessible keyboard and touch interactions for flashcard review.
 */
export function useFlashcardInteraction(
  isFlipped: boolean,
  options: FlashcardInteractionOptions = {},
): FlashcardInteraction {
  const [isAnimating, setIsAnimating] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'forward' | 'backward'>('forward');
  const [swipeOffset, setSwipeOffset] = useState(0);

  const handleFlip = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setFlipDirection(isFlipped ? 'backward' : 'forward');
    options.onFlip?.();
    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating, isFlipped, options]);

  const handleSwipe = useCallback(
    (direction: 'left' | 'right') => {
      if (isAnimating) return;
      setSwipeOffset(direction === 'left' ? -100 : 100);
      setIsAnimating(true);
      setTimeout(() => {
        if (direction === 'left') {
          options.onNext?.();
        } else {
          options.onPrev?.();
        }
        setSwipeOffset(0);
        setIsAnimating(false);
      }, 300);
    },
    [isAnimating, options],
  );

  const resetSwipe = useCallback(() => {
    setSwipeOffset(0);
  }, []);

  return {
    isFlipped,
    isAnimating,
    flipDirection,
    handleFlip,
    handleSwipe,
    swipeOffset,
    resetSwipe,
    flipButtonProps: {
      onClick: handleFlip,
      'aria-label': isFlipped ? 'Show question' : 'Show answer',
      'aria-pressed': isFlipped,
    },
  };
}
