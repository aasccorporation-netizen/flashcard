import '@testing-library/jest-dom';
import { vi, beforeEach } from 'vitest';

// Mock crypto.randomUUID for environments that don't support it
if (!globalThis.crypto?.randomUUID) {
  Object.defineProperty(globalThis, 'crypto', {
    value: {
      randomUUID: () =>
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }),
    },
    writable: true,
    configurable: true,
  });
}

/**
 * In-memory storage to simulate IndexedDB for idb-keyval.
 * Uses vi.mock to directly mock the idb-keyval API functions,
 * avoiding the complexity of simulating the full IndexedDB API.
 */
const store = new Map<string, unknown>();

vi.mock('idb-keyval', () => ({
  get: vi.fn(async (key: string) => store.get(String(key))),
  set: vi.fn(async (key: string, value: unknown) => {
    store.set(String(key), value);
  }),
  del: vi.fn(async (key: string) => {
    store.delete(String(key));
  }),
  clear: vi.fn(async () => {
    store.clear();
  }),
  entries: vi.fn(async () => store.entries()),
  keys: vi.fn(async () => store.keys()),
  values: vi.fn(async () => store.values()),
  createStore: vi.fn(() => {
    return (txMode: string, callback: (store: {
      get: (key: IDBValidKey) => Promise<unknown>;
      set: (key: IDBValidKey, value: unknown) => Promise<void>;
      del: (key: IDBValidKey) => Promise<void>;
      clear: () => Promise<void>;
    }) => Promise<unknown>) => {
      return callback({
        get: async (key: IDBValidKey) => store.get(String(key)),
        set: async (key: IDBValidKey, value: unknown) => { store.set(String(key), value); },
        del: async (key: IDBValidKey) => { store.delete(String(key)); },
        clear: async () => { store.clear(); },
      });
    };
  }),
}));

// Clear the in-memory store before each test
beforeEach(() => {
  store.clear();
});
