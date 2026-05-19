import { describe, it, expect } from 'vitest';
import { calculateNextReview, getDueCards } from '../src/lib/spaced-repetition';
import type { SpacedRepetitionEntry, ConfidenceRating } from '../src/types';

describe('Spaced Repetition (SM-2 Algorithm)', () => {
  describe('calculateNextReview', () => {
    it('creates a new entry with default values for a new card', () => {
      const result = calculateNextReview(null, 5);

      expect(result.easinessFactor).toBe(2.5);
      expect(result.interval).toBe(1);
      expect(result.repetitions).toBe(1);
      expect(result.lastRating).toBe(5);
      expect(result.cardId).toBe('');
      expect(result.lastReviewDate).toBeTruthy();
      expect(result.nextReviewDate).toBeTruthy();
    });

    it('resets repetitions when rating is below 3 (incorrect)', () => {
      const existingEntry: SpacedRepetitionEntry = {
        cardId: 'test-1',
        easinessFactor: 2.5,
        interval: 10,
        repetitions: 5,
        nextReviewDate: new Date(Date.now() + 86400000 * 10).toISOString(),
        lastReviewDate: new Date().toISOString(),
        lastRating: 4,
      };

      const result = calculateNextReview(existingEntry, 0);

      expect(result.repetitions).toBe(0);
      expect(result.interval).toBe(1);
      expect(result.lastRating).toBe(0);
    });

    it('increases interval for correct responses (rating >= 3)', () => {
      const entry: SpacedRepetitionEntry = {
        cardId: 'test-1',
        easinessFactor: 2.5,
        interval: 1,
        repetitions: 1,
        nextReviewDate: new Date(Date.now() + 86400000).toISOString(),
        lastReviewDate: new Date().toISOString(),
        lastRating: 4,
      };

      const result = calculateNextReview(entry, 4);

      // Second repetition should have interval of 6 days
      expect(result.repetitions).toBe(2);
      expect(result.interval).toBe(6);
    });

    it('uses easiness factor for intervals after second repetition', () => {
      const ef = 2.5;
      const entry: SpacedRepetitionEntry = {
        cardId: 'test-1',
        easinessFactor: ef,
        interval: 6,
        repetitions: 2,
        nextReviewDate: new Date(Date.now() + 86400000 * 6).toISOString(),
        lastReviewDate: new Date().toISOString(),
        lastRating: 4,
      };

      const result = calculateNextReview(entry, 4);

      expect(result.repetitions).toBe(3);
      expect(result.interval).toBe(Math.round(6 * ef));
    });

    it('adjusts easiness factor based on rating quality', () => {
      const entry: SpacedRepetitionEntry = {
        cardId: 'test-1',
        easinessFactor: 2.5,
        interval: 10,
        repetitions: 5,
        nextReviewDate: new Date(Date.now() + 86400000 * 10).toISOString(),
        lastReviewDate: new Date().toISOString(),
        lastRating: 4,
      };

      // Rating 5 should increase EF
      const result = calculateNextReview(entry, 5);
      expect(result.easinessFactor).toBeGreaterThan(2.5);

      // Rating 0 should decrease EF significantly
      const result2 = calculateNextReview(entry, 0);
      expect(result2.easinessFactor).toBeLessThan(2.5);
    });

    it('clamps easiness factor between min and max', () => {
      const lowEfEntry: SpacedRepetitionEntry = {
        cardId: 'test-1',
        easinessFactor: 1.3,
        interval: 1,
        repetitions: 0,
        nextReviewDate: new Date().toISOString(),
        lastReviewDate: new Date().toISOString(),
        lastRating: 0,
      };

      // Use a bad rating multiple times - EF should not go below 1.3
      let entry = lowEfEntry;
      for (let i = 0; i < 10; i++) {
        entry = calculateNextReview(entry, 0);
        expect(entry.easinessFactor).toBeGreaterThanOrEqual(1.3);
        expect(entry.easinessFactor).toBeLessThanOrEqual(3.0);
      }
    });

    it('handles all valid confidence ratings (0-5)', () => {
      const ratings: ConfidenceRating[] = [0, 1, 2, 3, 4, 5];

      ratings.forEach((rating) => {
        const result = calculateNextReview(null, rating);
        expect(result.lastRating).toBe(rating);

        if (rating >= 3) {
          expect(result.repetitions).toBe(1);
          expect(result.interval).toBeGreaterThan(0);
        } else {
          expect(result.repetitions).toBe(0);
          expect(result.interval).toBe(0);
        }
      });
    });

    it('sets nextReviewDate in the future for correct answers', () => {
      const result = calculateNextReview(null, 5);
      const nextDate = new Date(result.nextReviewDate);
      expect(nextDate.getTime()).toBeGreaterThan(Date.now() - 1000);
    });
  });

  describe('getDueCards', () => {
    it('returns cards with nextReviewDate in the past', () => {
      const now = new Date();
      const past = new Date(now.getTime() - 86400000).toISOString();
      const future = new Date(now.getTime() + 86400000).toISOString();

      const schedule: Record<string, SpacedRepetitionEntry> = {
        'due-card': {
          cardId: 'due-card',
          easinessFactor: 2.5,
          interval: 1,
          repetitions: 1,
          nextReviewDate: past,
          lastReviewDate: past,
          lastRating: 3,
        },
        'future-card': {
          cardId: 'future-card',
          easinessFactor: 2.5,
          interval: 10,
          repetitions: 5,
          nextReviewDate: future,
          lastReviewDate: now.toISOString(),
          lastRating: 5,
        },
      };

      const dueCards = getDueCards(schedule);
      expect(dueCards).toHaveLength(1);
      expect(dueCards[0].cardId).toBe('due-card');
    });

    it('returns empty array for empty schedule', () => {
      const dueCards = getDueCards({});
      expect(dueCards).toHaveLength(0);
    });
  });
});
