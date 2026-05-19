/**
 * Settings Store - Zustand store for user preferences.
 * Persists to IndexedDB for offline access.
 * Pedagogical design: Age-adaptive settings adjust UI for different grade levels.
 */
import { create } from 'zustand';
import { get as idbGet, set as idbSet } from 'idb-keyval';
import type { AppSettings } from '../types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../lib/constants';

interface SettingsState {
  settings: AppSettings;
  initialized: boolean;
  initialize: () => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  initialized: false,

  initialize: async () => {
    try {
      const saved = await idbGet<AppSettings>(STORAGE_KEYS.SETTINGS);
      if (saved) {
        set({ settings: { ...DEFAULT_SETTINGS, ...saved }, initialized: true });
      } else {
        set({ initialized: true });
      }
    } catch {
      set({ initialized: true });
    }
  },

  updateSettings: async (updates) => {
    const state = get();
    const newSettings = { ...state.settings, ...updates };
    try {
      await idbSet(STORAGE_KEYS.SETTINGS, newSettings);
    } catch (e) {
      console.warn('Failed to persist settings:', e);
    }
    set({ settings: newSettings });
  },

  resetSettings: async () => {
    try {
      await idbSet(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    } catch (e) {
      console.warn('Failed to reset settings in storage:', e);
    }
    set({ settings: DEFAULT_SETTINGS });
  },
}));
