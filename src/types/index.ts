/**
 * Flashcard App - Core Type Definitions
 * Pedagogical design: Types are designed to support active recall and spaced repetition
 * across multiple grade levels (K-12).
 */

/** Age groups for adaptive theming and content filtering */
export type AgeGroup = 'elementary' | 'middle' | 'high';

/** Difficulty levels to scaffold learning across grade bands */
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** Subjects covered in the sample dataset */
export type Subject = 'math' | 'science' | 'language-arts' | 'history';

/** Study modes supporting different pedagogical approaches */
export type StudyMode = 'review' | 'quiz' | 'spaced-repetition';

/**
 * Confidence ratings for spaced repetition (SM-2 algorithm).
 * 0 = Complete blackout, 1 = Incorrect but remembered upon seeing answer,
 * 2 = Incorrect but answer felt familiar, 3 = Correct with difficulty,
 * 4 = Correct after some hesitation, 5 = Perfect recall
 */
export type ConfidenceRating = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * FlashCard - the core learning unit.
 * Supports active recall by separating question (front) from answer (back).
 */
export interface FlashCard {
  /** Unique identifier */
  id: string;
  /** Front of card - the prompt/question */
  front: string;
  /** Back of card - the answer/explanation */
  back: string;
  /** Optional hint shown before revealing answer (scaffolding) */
  hint?: string;
  /** Subject categorization */
  subject: Subject;
  /** Grade-appropriate difficulty */
  difficulty: Difficulty;
  /** Target age group */
  ageGroup: AgeGroup;
  /** Optional tags for custom categorization */
  tags: string[];
  /** ISO date string of creation */
  createdAt: string;
  /** ISO date string of last modification */
  updatedAt: string;
}

/**
 * SpacedRepetitionEntry - per-card scheduling data.
 * Implements the SM-2 algorithm for optimal review timing.
 * Pedagogical rationale: Spaced repetition leverages the spacing effect,
 * where information is better retained when reviews are timed to occur
 * just before the learner would forget it.
 */
export interface SpacedRepetitionEntry {
  cardId: string;
  /** Current easiness factor (default 2.5) */
  easinessFactor: number;
  /** Current interval in days before next review */
  interval: number;
  /** Number of consecutive correct reviews */
  repetitions: number;
  /** ISO date string of next scheduled review */
  nextReviewDate: string;
  /** ISO date string of last review */
  lastReviewDate: string;
  /** Last confidence rating given */
  lastRating: ConfidenceRating;
}

/**
 * StudySession - tracks a single study session
 */
export interface StudySession {
  id: string;
  mode: StudyMode;
  date: string;
  cardsReviewed: number;
  cardsCorrect: number;
  durationMinutes: number;
  subject?: Subject;
}

/**
 * CardProgress - aggregated progress data for a single card
 */
export interface CardProgress {
  cardId: string;
  /** Total times this card has been reviewed */
  totalReviews: number;
  /** Number of correct responses */
  correctCount: number;
  /** Current mastery percentage (0-100) */
  mastery: number;
  /** Current streak of consecutive correct answers */
  streak: number;
  /** Best streak ever */
  bestStreak: number;
  /** Last study date */
  lastStudied: string;
}

/**
 * AppSettings - user-configurable settings
 */
export interface AppSettings {
  /** Student's age group for adaptive theming */
  ageGroup: AgeGroup;
  /** Dyslexia-friendly font toggle */
  dyslexiaFont: boolean;
  /** High contrast mode */
  highContrast: boolean;
  /** Reduced motion for accessibility */
  reducedMotion: boolean;
  /** Sound effects toggle */
  soundEnabled: boolean;
  /** Haptic feedback toggle (mobile) */
  hapticEnabled: boolean;
  /** Cards per study session */
  cardsPerSession: number;
  /** Dark mode */
  darkMode: boolean;
}

/**
 * GradeBand - configurable grade ranges
 * Not hardcoded - makes the app content-agnostic
 */
export interface GradeBand {
  id: string;
  name: string;
  label: string;
  minAge: number;
  maxAge: number;
  defaultAgeGroup: AgeGroup;
}

/**
 * ImportExportData - shape of imported/exported data
 */
export interface ImportExportData {
  version: string;
  exportedAt: string;
  cards: FlashCard[];
  progress?: Record<string, CardProgress>;
  schedule?: Record<string, SpacedRepetitionEntry>;
}
