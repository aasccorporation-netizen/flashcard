/**
 * QuizMode - Interactive quiz mode with typed answer submission.
 * Provides instant constructive feedback on correct/incorrect answers.
 * Pedagogical design: Active recall through typed answers strengthens memory
 * more than simple recognition. Constructive feedback after incorrect answers
 * supports learning from mistakes.
 */
import React, { useState, useCallback, useRef } from 'react';
import type { FlashCard as FlashCardType } from '../../types';
import { FlashCard } from '../cards/FlashCard';
import { ProgressBar } from '../ui/ProgressBar';

interface QuizModeProps {
  cards: FlashCardType[];
  onComplete: (correct: number, total: number) => void;
  onExit: () => void;
}

export function QuizMode({ cards, onComplete, onExit }: QuizModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const currentCard = cards[currentIndex];
  const progress = cards.length > 0 ? (currentIndex / cards.length) * 100 : 0;
  const isLastCard = currentIndex === cards.length - 1;

  const handleSubmitAnswer = useCallback(() => {
    if (!userAnswer.trim() || showResult) return;

    const normalizedAnswer = userAnswer.trim().toLowerCase();
    const normalizedCorrect = currentCard.back.trim().toLowerCase();
    const correct = normalizedAnswer === normalizedCorrect;

    setIsCorrect(correct);
    setShowResult(true);
    setScore((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1,
    }));
  }, [userAnswer, currentCard, showResult]);

  const handleNext = useCallback(() => {
    if (isLastCard) {
      onComplete(score.correct + (isCorrect ? 1 : 0), score.total + 1);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setIsFlipped(false);
    setUserAnswer('');
    setShowResult(false);
    setIsCorrect(null);
    inputRef.current?.focus();
  }, [isLastCard, score, isCorrect, onComplete]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (showResult) {
          handleNext();
        } else {
          handleSubmitAnswer();
        }
      }
    },
    [showResult, handleNext, handleSubmitAnswer],
  );

  if (!currentCard) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-[var(--color-text-secondary)]">No cards to quiz</p>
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
          ← Exit Quiz
        </button>
        <span className="text-sm text-[var(--color-text-secondary)]">
          Card {currentIndex + 1} of {cards.length}
        </span>
      </div>

      {/* Score */}
      <div className="flex justify-center gap-6 text-sm">
        <span className="text-[var(--color-success)]">✓ {score.correct}</span>
        <span className="text-[var(--color-error)]">✗ {score.total - score.correct}</span>
        <span className="text-[var(--color-text-secondary)]">
          {score.total > 0 ? `${Math.round((score.correct / score.total) * 100)}%` : '—'}
        </span>
      </div>

      {/* Progress bar */}
      <ProgressBar value={progress} label="Quiz Progress" size="sm" />

      {/* Card - show front only until flipped */}
      <FlashCard
        card={currentCard}
        isFlipped={isFlipped}
        onFlip={handleFlip}
        showBadges={false}
      />

      {/* Answer input */}
      {!isFlipped && (
        <div className="max-w-lg mx-auto space-y-2">
          <label htmlFor="quiz-answer" className="block text-sm font-medium text-[var(--color-text)]">
            Type your answer:
          </label>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              id="quiz-answer"
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter your answer..."
              autoComplete="off"
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--color-border)]
                bg-[var(--color-bg)] text-[var(--color-text)]
                placeholder:text-[var(--color-text-secondary)]
                focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              disabled={showResult}
            />
            <button
              onClick={handleSubmitAnswer}
              disabled={!userAnswer.trim() || showResult}
              className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg
                hover:opacity-90 disabled:opacity-50 transition-opacity text-sm font-medium"
            >
              Submit
            </button>
          </div>
        </div>
      )}

      {/* Result feedback */}
      {showResult && (
        <div className="max-w-lg mx-auto">
          <div
            className={`p-4 rounded-xl border-2 ${
              isCorrect
                ? 'border-[var(--color-success)] bg-green-50 dark:bg-green-900/20'
                : 'border-[var(--color-error)] bg-red-50 dark:bg-red-900/20'
            }`}
          >
            <p className={`font-medium ${isCorrect ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
              {isCorrect ? '✓ Correct!' : '✗ Not quite'}
            </p>
            {/* Constructive feedback: Show correct answer on failure */}
            {!isCorrect && (
              <div className="mt-2">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  The correct answer is:
                </p>
                <p className="mt-1 font-medium text-[var(--color-text)]">
                  {currentCard.back}
                </p>
                {currentCard.hint && (
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)] italic">
                    💡 {currentCard.hint}
                  </p>
                )}
              </div>
            )}
            <button
              onClick={handleNext}
              className="mt-3 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg
                hover:opacity-90 transition-opacity text-sm font-medium"
            >
              {isLastCard ? 'See Results' : 'Next Card →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
