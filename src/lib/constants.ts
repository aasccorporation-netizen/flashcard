/**
 * Centralized configuration constants.
 * Pedagogical design: All grades/subjects/settings are configurable here
 * rather than hardcoded, allowing educators to customize for any subject or language.
 */
import type { GradeBand } from '../types';

/** Available grade bands - fully configurable */
export const GRADE_BANDS: GradeBand[] = [
  { id: 'k-5', name: 'elementary', label: 'Elementary (K–5)', minAge: 5, maxAge: 11, defaultAgeGroup: 'elementary' },
  { id: '6-8', name: 'middle', label: 'Middle School (6–8)', minAge: 11, maxAge: 14, defaultAgeGroup: 'middle' },
  { id: '9-12', name: 'high', label: 'High School (9–12)', minAge: 14, maxAge: 18, defaultAgeGroup: 'high' },
];

/** Default settings for new users */
export const DEFAULT_SETTINGS = {
  ageGroup: 'middle' as const,
  dyslexiaFont: false,
  highContrast: false,
  reducedMotion: false,
  soundEnabled: true,
  hapticEnabled: true,
  cardsPerSession: 10,
  darkMode: false,
};

/** SM-2 spaced repetition algorithm parameters */
export const SM2_PARAMS = {
  /** Minimum easiness factor (prevents cards from becoming too infrequent) */
  MIN_EF: 1.3,
  /** Maximum easiness factor */
  MAX_EF: 3.0,
  /** Initial easiness factor for new cards */
  INITIAL_EF: 2.5,
  /** Initial interval in days (first review) */
  INITIAL_INTERVAL: 1,
  /** Interval after first successful review */
  SECOND_INTERVAL: 6,
  /** Default cards per session */
  DEFAULT_CARDS_PER_SESSION: 10,
  /** Maximum review limit per day */
  MAX_REVIEWS_PER_DAY: 100,
};

/** Local storage and IndexedDB keys */
export const STORAGE_KEYS = {
  SETTINGS: 'flashcard-settings',
  CARDS: 'flashcard-cards',
  PROGRESS: 'flashcard-progress',
  SCHEDULE: 'flashcard-schedule',
  SESSIONS: 'flashcard-sessions',
  SAMPLE_LOADED: 'flashcard-sample-loaded',
};

/** App version for import/export compatibility */
export const APP_VERSION = '1.0.0';
