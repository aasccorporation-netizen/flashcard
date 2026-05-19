/**
 * Study store - manages current study session state
 */
import { create } from 'zustand';
import type { FlashCard, StudyMode, ConfidenceRating } from '../types';

interface StudyState {
  /** Currently active study mode */
  mode: StudyMode | null;
  /** Cards in the current session */
  cards: FlashCard[];
  /** Current card index */
  currentIndex: number;
  /** Is the card flipped? */
  isFlipped: boolean;
  /** Session start time */
  sessionStart: number | null;
  /** Cards reviewed this session */
  reviewedCount: number;
  /** Correct answers this session */
  correctCount: number;
  /** Quiz mode specific state */
  userAnswer: string;
  showResult: boolean;
  isCorrect: boolean | null;
  /** Answers for answer history */
  answerHistory: { cardId: string; correct: boolean; rating?: ConfidenceRating }[];

  /** Start a study session */
  startSession: (mode: StudyMode, cards: FlashCard[]) => void;
  /** Flip the current card */
  flipCard: () => void;
  /** Go to next card */
  nextCard: () => void;
  /** Go to previous card */
  prevCard: () => void;
  /** Record answer for quiz mode */
  submitAnswer: (answer: string, correctAnswer: string) => void;
  /** Record confidence rating for spaced repetition */
  rateCard: (rating: ConfidenceRating) => void;
  /** Set user answer text */
  setUserAnswer: (answer: string) => void;
  /** End the current session */
  endSession: () => { reviewed: number; correct: number };
  /** Reset study state */
  reset: () => void;
}

const initialState = {
  mode: null as StudyMode | null,
  cards: [] as FlashCard[],
  currentIndex: 0,
  isFlipped: false,
  sessionStart: null as number | null,
  reviewedCount: 0,
  correctCount: 0,
  userAnswer: '',
  showResult: false,
  isCorrect: null as boolean | null,
  answerHistory: [] as { cardId: string; correct: boolean; rating?: ConfidenceRating }[],
};

export const useStudyStore = create<StudyState>((set, get) => ({
  ...initialState,

  startSession: (mode, cards) => {
    set({
      mode,
      cards,
      currentIndex: 0,
      isFlipped: false,
      sessionStart: Date.now(),
      reviewedCount: 0,
      correctCount: 0,
      userAnswer: '',
      showResult: false,
      isCorrect: null,
      answerHistory: [],
    });
  },

  flipCard: () => {
    set((state) => ({ isFlipped: !state.isFlipped }));
  },

  nextCard: () => {
    const state = get();
    if (state.currentIndex < state.cards.length - 1) {
      set({
        currentIndex: state.currentIndex + 1,
        isFlipped: false,
        userAnswer: '',
        showResult: false,
        isCorrect: null,
      });
    }
  },

  prevCard: () => {
    const state = get();
    if (state.currentIndex > 0) {
      set({
        currentIndex: state.currentIndex - 1,
        isFlipped: false,
        userAnswer: '',
        showResult: false,
        isCorrect: null,
      });
    }
  },

  submitAnswer: (answer, correctAnswer) => {
    const normalizedAnswer = answer.trim().toLowerCase();
    const normalizedCorrect = correctAnswer.trim().toLowerCase();
    const correct = normalizedAnswer === normalizedCorrect;

    set((state) => ({
      userAnswer: answer,
      showResult: true,
      isCorrect: correct,
      reviewedCount: state.reviewedCount + 1,
      correctCount: state.correctCount + (correct ? 1 : 0),
      answerHistory: [
        ...state.answerHistory,
        { cardId: state.cards[state.currentIndex]?.id ?? '', correct },
      ],
    }));
  },

  rateCard: (rating) => {
    set((state) => ({
      reviewedCount: state.reviewedCount + 1,
      correctCount: state.correctCount + (rating >= 3 ? 1 : 0),
      answerHistory: [
        ...state.answerHistory,
        {
          cardId: state.cards[state.currentIndex]?.id ?? '',
          correct: rating >= 3,
          rating,
        },
      ],
    }));
  },

  setUserAnswer: (answer) => {
    set({ userAnswer: answer });
  },

  endSession: () => {
    const state = get();
    return { reviewed: state.reviewedCount, correct: state.correctCount };
  },

  reset: () => {
    set(initialState);
  },
}));
