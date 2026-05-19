/**
 * Card Store - Zustand store for flashcard CRUD operations.
 * Persists to IndexedDB via idb-keyval for offline use.
 */
import { create } from 'zustand';
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import type { FlashCard, CardProgress, SpacedRepetitionEntry, StudySession, ConfidenceRating } from '../types';
import { STORAGE_KEYS } from '../lib/constants';
import { calculateNextReview } from '../lib/spaced-repetition';
import { SAMPLE_CARDS } from '../lib/sample-data';

interface CardState {
  cards: FlashCard[];
  progress: Record<string, CardProgress>;
  schedule: Record<string, SpacedRepetitionEntry>;
  sessions: StudySession[];
  sampleLoaded: boolean;
  initialized: boolean;
  loading: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  addCard: (card: Omit<FlashCard, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCard: (id: string, updates: Partial<FlashCard>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  loadSampleData: () => Promise<void>;
  recordReview: (cardId: string, rating: ConfidenceRating) => Promise<void>;
  getDueCards: () => FlashCard[];
  getCardProgress: (cardId: string) => CardProgress;
  addSession: (session: Omit<StudySession, 'id' | 'date'>) => void;
  importCards: (cards: FlashCard[]) => Promise<void>;
  clearAllData: () => Promise<void>;
}

export const useCardStore = create<CardState>((set, get) => ({
  cards: [],
  progress: {},
  schedule: {},
  sessions: [],
  sampleLoaded: false,
  initialized: false,
  loading: false,
  error: null,

  initialize: async () => {
    set({ loading: true, error: null });
    try {
      const [cards, progress, schedule, sessions, sampleLoaded] = await Promise.all([
        idbGet<FlashCard[]>(STORAGE_KEYS.CARDS),
        idbGet<Record<string, CardProgress>>(STORAGE_KEYS.PROGRESS),
        idbGet<Record<string, SpacedRepetitionEntry>>(STORAGE_KEYS.SCHEDULE),
        idbGet<StudySession[]>(STORAGE_KEYS.SESSIONS),
        idbGet<boolean>(STORAGE_KEYS.SAMPLE_LOADED),
      ]);

      set({
        cards: Array.isArray(cards) ? cards : [],
        progress: typeof progress === 'object' && progress !== null ? progress : {},
        schedule: typeof schedule === 'object' && schedule !== null ? schedule : {},
        sessions: Array.isArray(sessions) ? sessions : [],
        sampleLoaded: !!sampleLoaded,
        initialized: true,
        loading: false,
      });
    } catch (err) {
      // If IndexedDB isn't available (e.g., private browsing), continue without persistence
      console.warn('Failed to load data from IndexedDB, continuing with defaults:', err);
      set({ error: 'Failed to load data from storage', loading: false, initialized: true });
    }
  },

  addCard: async (cardData) => {
    const state = get();
    const now = new Date().toISOString();
    const newCard: FlashCard = {
      ...cardData,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };

    const updatedCards = [...state.cards, newCard];
    try {
      await idbSet(STORAGE_KEYS.CARDS, updatedCards);
    } catch (e) {
      console.warn('Failed to persist card, changes saved in memory only:', e);
    }
    set({ cards: updatedCards });
  },

  updateCard: async (id, updates) => {
    const state = get();
    const updatedCards = state.cards.map((card) =>
      card.id === id ? { ...card, ...updates, updatedAt: new Date().toISOString() } : card,
    );
    try {
      await idbSet(STORAGE_KEYS.CARDS, updatedCards);
    } catch (e) {
      console.warn('Failed to persist card update:', e);
    }
    set({ cards: updatedCards });
  },

  deleteCard: async (id) => {
    const state = get();
    const updatedCards = state.cards.filter((card) => card.id !== id);
    const { [id]: _removedProgress, ...remainingProgress } = state.progress;
    const { [id]: _removedSchedule, ...remainingSchedule } = state.schedule;

    try {
      await Promise.all([
        idbSet(STORAGE_KEYS.CARDS, updatedCards),
        idbSet(STORAGE_KEYS.PROGRESS, remainingProgress),
        idbSet(STORAGE_KEYS.SCHEDULE, remainingSchedule),
      ]);
    } catch (e) {
      console.warn('Failed to persist deletion:', e);
    }

    set({
      cards: updatedCards,
      progress: remainingProgress,
      schedule: remainingSchedule,
    });
  },

  loadSampleData: async () => {
    const state = get();
    if (state.sampleLoaded) return;

    const now = new Date().toISOString();
    const cardsWithTimestamps = SAMPLE_CARDS.map((card) => ({
      ...card,
      createdAt: card.createdAt || now,
      updatedAt: now,
    }));

    try {
      await idbSet(STORAGE_KEYS.CARDS, cardsWithTimestamps);
      await idbSet(STORAGE_KEYS.SAMPLE_LOADED, true);
    } catch (e) {
      console.warn('Failed to persist sample data:', e);
    }

    set({ cards: cardsWithTimestamps, sampleLoaded: true });
  },

  recordReview: async (cardId, rating) => {
    const state = get();
    const now = new Date().toISOString();

    // Update spaced repetition schedule
    const currentEntry = state.schedule[cardId] ?? null;
    const newEntry = calculateNextReview(currentEntry, rating);
    newEntry.cardId = cardId;
    const updatedSchedule = { ...state.schedule, [cardId]: newEntry };

    // Update card progress
    const currentProgress = state.progress[cardId] ?? {
      cardId,
      totalReviews: 0,
      correctCount: 0,
      mastery: 0,
      streak: 0,
      bestStreak: 0,
      lastStudied: now,
    };

    const isCorrect = rating >= 3;
    const newStreak = isCorrect ? currentProgress.streak + 1 : 0;
    const updatedProgress: CardProgress = {
      ...currentProgress,
      totalReviews: currentProgress.totalReviews + 1,
      correctCount: currentProgress.correctCount + (isCorrect ? 1 : 0),
      mastery: Math.round(
        ((currentProgress.correctCount + (isCorrect ? 1 : 0)) /
          (currentProgress.totalReviews + 1)) *
          100,
      ),
      streak: newStreak,
      bestStreak: Math.max(currentProgress.bestStreak, newStreak),
      lastStudied: now,
    };

    const updatedProgressMap = { ...state.progress, [cardId]: updatedProgress };

    try {
      await Promise.all([
        idbSet(STORAGE_KEYS.SCHEDULE, updatedSchedule),
        idbSet(STORAGE_KEYS.PROGRESS, updatedProgressMap),
      ]);
    } catch (e) {
      console.warn('Failed to persist review:', e);
    }

    set({ schedule: updatedSchedule, progress: updatedProgressMap });
  },

  getDueCards: () => {
    const state = get();
    const now = new Date();
    const dueCardIds = new Set(
      Object.values(state.schedule)
        .filter((entry) => new Date(entry.nextReviewDate) <= now)
        .map((entry) => entry.cardId),
    );
    return state.cards.filter((card) => dueCardIds.has(card.id));
  },

  getCardProgress: (cardId) => {
    const state = get();
    return (
      state.progress[cardId] ?? {
        cardId,
        totalReviews: 0,
        correctCount: 0,
        mastery: 0,
        streak: 0,
        bestStreak: 0,
        lastStudied: '',
      }
    );
  },

  addSession: (sessionData) => {
    const state = get();
    const newSession: StudySession = {
      ...sessionData,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };
    const updatedSessions = [...state.sessions, newSession];
    try {
      idbSet(STORAGE_KEYS.SESSIONS, updatedSessions);
    } catch (e) {
      console.warn('Failed to persist session:', e);
    }
    set({ sessions: updatedSessions });
  },

  importCards: async (cards) => {
    const state = get();
    const now = new Date().toISOString();
    const timestampedCards = cards.map((card) => ({
      ...card,
      createdAt: card.createdAt || now,
      updatedAt: now,
    }));
    const updatedCards = [...state.cards, ...timestampedCards];
    try {
      await idbSet(STORAGE_KEYS.CARDS, updatedCards);
    } catch (e) {
      console.warn('Failed to persist imported cards:', e);
    }
    set({ cards: updatedCards });
  },

  clearAllData: async () => {
    try {
      await Promise.all([
        idbDel(STORAGE_KEYS.CARDS),
        idbDel(STORAGE_KEYS.PROGRESS),
        idbDel(STORAGE_KEYS.SCHEDULE),
        idbDel(STORAGE_KEYS.SESSIONS),
        idbDel(STORAGE_KEYS.SAMPLE_LOADED),
      ]);
    } catch (e) {
      console.warn('Failed to clear persisted data:', e);
    }
    set({
      cards: [],
      progress: {},
      schedule: {},
      sessions: [],
      sampleLoaded: false,
    });
  },
}));
