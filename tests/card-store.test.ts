import { describe, it, expect, beforeEach } from 'vitest';
import { useCardStore } from '../src/store/card-store';

// Reset store state before each test
beforeEach(() => {
  useCardStore.setState({
    cards: [],
    progress: {},
    schedule: {},
    sessions: [],
    sampleLoaded: false,
    initialized: true,
    loading: false,
    error: null,
  });
});

describe('Card Store', () => {
  describe('addCard', () => {
    it('adds a card to the collection', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Test Question',
        back: 'Test Answer',
        subject: 'math',
        difficulty: 'beginner',
        ageGroup: 'elementary',
        tags: ['test'],
      });

      const state = useCardStore.getState();
      expect(state.cards).toHaveLength(1);
      expect(state.cards[0].front).toBe('Test Question');
      expect(state.cards[0].id).toBeTruthy();
      expect(state.cards[0].createdAt).toBeTruthy();
    });

    it('assigns unique IDs to each card', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Q1', back: 'A1', subject: 'math', difficulty: 'beginner', ageGroup: 'elementary', tags: [],
      });
      await store.addCard({
        front: 'Q2', back: 'A2', subject: 'science', difficulty: 'intermediate', ageGroup: 'middle', tags: [],
      });

      const state = useCardStore.getState();
      expect(state.cards[0].id).not.toBe(state.cards[1].id);
    });
  });

  describe('updateCard', () => {
    it('updates an existing card', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Original', back: 'Original Answer', subject: 'math', difficulty: 'beginner', ageGroup: 'elementary', tags: [],
      });

      const cardId = useCardStore.getState().cards[0].id;
      const createdAt = useCardStore.getState().cards[0].createdAt;

      // Small delay to ensure different timestamps
      await new Promise((r) => setTimeout(r, 10));

      await store.updateCard(cardId, { front: 'Updated Question' });

      const state = useCardStore.getState();
      expect(state.cards[0].front).toBe('Updated Question');
      expect(state.cards[0].updatedAt).not.toBe(createdAt);
    });
  });

  describe('deleteCard', () => {
    it('removes a card from the collection', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Delete Me', back: 'Bye', subject: 'math', difficulty: 'beginner', ageGroup: 'elementary', tags: [],
      });

      const cardId = useCardStore.getState().cards[0].id;
      await store.deleteCard(cardId);

      const state = useCardStore.getState();
      expect(state.cards).toHaveLength(0);
    });

    it('removes associated progress and schedule data', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Test', back: 'Test', subject: 'math', difficulty: 'beginner', ageGroup: 'elementary', tags: [],
      });

      const cardId = useCardStore.getState().cards[0].id;

      // Manually add progress and schedule
      useCardStore.setState({
        progress: { [cardId]: { cardId, totalReviews: 5, correctCount: 4, mastery: 80, streak: 3, bestStreak: 5, lastStudied: new Date().toISOString() } },
        schedule: { [cardId]: { cardId, easinessFactor: 2.5, interval: 10, repetitions: 5, nextReviewDate: new Date().toISOString(), lastReviewDate: new Date().toISOString(), lastRating: 4 } },
      });

      await store.deleteCard(cardId);

      const state = useCardStore.getState();
      expect(state.progress[cardId]).toBeUndefined();
      expect(state.schedule[cardId]).toBeUndefined();
    });
  });

  describe('recordReview', () => {
    it('updates progress for reviewed cards', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Test', back: 'Answer', subject: 'science', difficulty: 'beginner', ageGroup: 'middle', tags: [],
      });

      const cardId = useCardStore.getState().cards[0].id;
      await store.recordReview(cardId, 5);

      const state = useCardStore.getState();
      expect(state.progress[cardId].totalReviews).toBe(1);
      expect(state.progress[cardId].correctCount).toBe(1);
      expect(state.progress[cardId].mastery).toBe(100);
      expect(state.progress[cardId].streak).toBe(1);
    });

    it('resets streak on incorrect answer', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Test', back: 'Answer', subject: 'math', difficulty: 'beginner', ageGroup: 'high', tags: [],
      });

      const cardId = useCardStore.getState().cards[0].id;

      // First correct
      await store.recordReview(cardId, 5);
      expect(useCardStore.getState().progress[cardId].streak).toBe(1);

      // Then incorrect
      await store.recordReview(cardId, 1);
      expect(useCardStore.getState().progress[cardId].streak).toBe(0);
    });

    it('creates spaced repetition entry', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Test', back: 'Answer', subject: 'history', difficulty: 'advanced', ageGroup: 'high', tags: [],
      });

      const cardId = useCardStore.getState().cards[0].id;
      await store.recordReview(cardId, 4);

      const state = useCardStore.getState();
      expect(state.schedule[cardId]).toBeTruthy();
      expect(state.schedule[cardId].easinessFactor).toBe(2.5);
      expect(state.schedule[cardId].lastRating).toBe(4);
    });
  });

  describe('clearAllData', () => {
    it('clears all cards, progress, schedule, and sessions', async () => {
      const store = useCardStore.getState();
      await store.addCard({
        front: 'Test', back: 'Test', subject: 'math', difficulty: 'beginner', ageGroup: 'elementary', tags: [],
      });

      await store.clearAllData();

      const state = useCardStore.getState();
      expect(state.cards).toHaveLength(0);
      expect(Object.keys(state.progress)).toHaveLength(0);
      expect(state.sessions).toHaveLength(0);
    });
  });
});
