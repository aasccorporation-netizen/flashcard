/**
 * SM-2 Spaced Repetition Algorithm
 *
 * Pedagogical rationale: The SM-2 algorithm (SuperMemo 2, Piotr Wozniak) implements
 * spaced repetition, which leverages the spacing effect - a psychological phenomenon
 * where information is better encoded into long-term memory when study sessions are
 * spaced out over time rather than massed together (cramming).
 *
 * The algorithm calculates optimal review intervals based on the learner's confidence
 * ratings, ensuring cards are reviewed just before they would be forgotten, maximizing
 * retention while minimizing study time.
 *
 * Reference: https://www.supermemo.com/en/archives1990-2015/english/ol/sm2
 */
import type { SpacedRepetitionEntry, ConfidenceRating } from '../types';
import { SM2_PARAMS } from './constants';

/**
 * Calculate the next review schedule using the SM-2 algorithm.
 *
 * @param entry - Current spaced repetition entry (or null for new cards)
 * @param rating - User's confidence rating (0-5)
 * @returns Updated SpacedRepetitionEntry
 *
 * Algorithm steps:
 * 1. If rating < 3 (incorrect), reset repetitions to 0 and interval to 1 day
 * 2. If rating >= 3 (correct), calculate new interval based on repetition count
 * 3. Update easiness factor: EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))
 * 4. Clamp EF between MIN_EF and MAX_EF
 */
export function calculateNextReview(
  entry: SpacedRepetitionEntry | null,
  rating: ConfidenceRating,
): SpacedRepetitionEntry {
  const now = new Date().toISOString();

  // For new cards, initialize with defaults
  if (!entry) {
    const initialInterval = rating >= 3 ? SM2_PARAMS.INITIAL_INTERVAL : 0;
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + initialInterval);

    return {
      cardId: '',
      easinessFactor: SM2_PARAMS.INITIAL_EF,
      interval: initialInterval,
      repetitions: rating >= 3 ? 1 : 0,
      nextReviewDate: nextDate.toISOString(),
      lastReviewDate: now,
      lastRating: rating,
    };
  }

  let { easinessFactor, interval, repetitions } = entry;

  // Update easiness factor based on quality of response
  // EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))
  const qualityDelta = 5 - rating;
  const efDelta = 0.1 - qualityDelta * (0.08 + qualityDelta * 0.02);
  easinessFactor = Math.max(
    SM2_PARAMS.MIN_EF,
    Math.min(SM2_PARAMS.MAX_EF, easinessFactor + efDelta),
  );

  if (rating >= 3) {
    // Correct response - increase interval
    repetitions += 1;

    switch (repetitions) {
      case 1:
        interval = SM2_PARAMS.INITIAL_INTERVAL;
        break;
      case 2:
        interval = SM2_PARAMS.SECOND_INTERVAL;
        break;
      default:
        interval = Math.round(interval * easinessFactor);
        break;
    }
  } else {
    // Incorrect response - reset progress
    // Pedagogical rationale: Resetting on failure ensures the card is reviewed
    // again soon, reinforcing the correct answer while the mistake is still fresh
    repetitions = 0;
    interval = SM2_PARAMS.INITIAL_INTERVAL;
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  return {
    ...entry,
    easinessFactor: Math.round(easinessFactor * 100) / 100,
    interval,
    repetitions,
    nextReviewDate: nextDate.toISOString(),
    lastReviewDate: now,
    lastRating: rating,
  };
}

/**
 * Get cards that are due for review today.
 * Cards with nextReviewDate <= now are considered "due".
 */
export function getDueCards(
  schedule: Record<string, SpacedRepetitionEntry>,
): SpacedRepetitionEntry[] {
  const now = new Date();
  return Object.values(schedule).filter((entry) => {
    const reviewDate = new Date(entry.nextReviewDate);
    return reviewDate <= now;
  });
}

/**
 * Get the number of cards due for review in the next N days.
 * Useful for the dashboard to show upcoming workload.
 */
export function getDueCardsCount(
  schedule: Record<string, SpacedRepetitionEntry>,
  daysAhead: number = 7,
): { date: string; count: number }[] {
  const result: { date: string; count: number }[] = [];

  for (let i = 0; i < daysAhead; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    date.setHours(23, 59, 59, 999);

    const count = Object.values(schedule).filter((entry) => {
      const reviewDate = new Date(entry.nextReviewDate);
      return reviewDate <= date;
    }).length;

    result.push({
      date: date.toISOString().split('T')[0],
      count,
    });
  }

  return result;
}
