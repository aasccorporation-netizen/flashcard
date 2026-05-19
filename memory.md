# Flashcard App - Bug Fix Memory

## Overview
This document records all bugs encountered and fixes applied during the initial development of the flashcard app. Use this as reference before making future changes.

---

## Bug #1: Naming Collision in Zustand Stores

**Files:** `src/store/card-store.ts`, `src/store/settings-store.ts`

**Error:** Zustand's `set`/`get` functions shadowed `idb-keyval`'s `set`/`get` imports. Every call to `idbSet()`/`idbGet()` called Zustand's state functions instead.

```ts
// BROKEN: Both Zustand and idb-keyval used the same names
import { create } from 'zustand';
import { get, set, del } from 'idb-keyval';

export const useCardStore = create<CardState>((set, get) => ({
  initialize: async () => {
    const cards = await get(STORAGE_KEYS.CARDS); // Called Zustand's get(), not idb-keyval's
  },
}));
```

**Fix:** Renamed idb-keyval imports with aliases:

```ts
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
```

Added try/catch around all persistence calls with graceful fallbacks to in-memory-only mode.

---

## Bug #2: Vite Config - Missing Vitest Type Support

**File:** `vite.config.ts`

**Error:** Used `defineConfig` from `'vite'` but the `test` property belongs to Vitest. TypeScript would error on the `test` config section.

**Fix:** Changed import to use Vitest's extended config:
```ts
import { defineConfig } from 'vitest/config';
```

---

## Bug #3: Test Setup - IndexedDB Mock Failed (Version 1)

**File:** `tests/setup.ts`

**Error:** The initial IndexedDB mock tried to simulate the full IndexedDB API (`indexedDB.open`, transactions, object stores, request callbacks), but `idb-keyval` v6's internal promise wrapping (`promisifyRequest`) couldn't interact with the mock correctly.

```
TypeError: Cannot set properties of null (setting 'onsuccess')
```

Every `idbSet`/`idbGet`/`idbDel` fell through to the catch handler, producing `console.warn("Failed to persist...")` messages for every test.

**Fix:** Rewrote the mock to use `vi.mock('idb-keyval', ...)` instead, directly mocking the library's API functions:
```ts
vi.mock('idb-keyval', () => ({
  get: vi.fn(async (key) => store.get(String(key))),
  set: vi.fn(async (key, value) => { store.set(String(key), value); }),
  del: vi.fn(async (key) => { store.delete(String(key)); }),
  clear: vi.fn(async () => { store.clear(); }),
  createStore: vi.fn(() => (txMode, callback) => callback({
    get: async (key) => store.get(String(key)),
    set: async (key, value) => { store.set(String(key), value); },
    del: async (key) => { store.delete(String(key)); },
    clear: async () => { store.clear(); },
  })),
}));
```

**Lesson:** For mocking IndexedDB-dependent libraries, mock the library itself rather than trying to simulate the DOM API. `vi.mock` calls are hoisted, so they execute before any imports, which is exactly what's needed.

---

## Bug #4: Unused Variables in Hook

**File:** `src/hooks/use-flashcard-interaction.ts`

**Error:** `swipeStartX` ref and `isSwiping` ref were declared but never used. With `noUnusedLocals: true` in tsconfig, this caused a TypeScript error.

**Fix:** Removed the unused refs.

---

## Bug #5: Props Spread Overriding ARIA Label

**File:** `src/components/cards/FlashCard.tsx`

**Error:** The outer `div` had an explicit `aria-label` with descriptive text (e.g., "Question: What is 2+2? Press to flip."), but then `{...flipButtonProps}` was spread onto the same div. The spread contained a generic `aria-label` ("Show question" / "Show answer") which overrode the descriptive one.

Additionally, `flipButtonProps` was still destructured from the hook but no longer used after removing the spread, causing a TS error.

**Fix:** 
1. Removed `{...flipButtonProps}` spread
2. Set `aria-pressed` directly on the div
3. Removed `flipButtonProps` from the hook's destructuring

---

## Bug #6: Missing `composite: true` in tsconfig.node.json

**File:** `tsconfig.node.json`

**Error:** The root `tsconfig.json` had `"references": [{ "path": "./tsconfig.node.json" }]` which requires the referenced config to have `"composite": true`. Without it, `npm run build` (`tsc -b`) would fail.

**Fix:** Added `"composite": true` to `tsconfig.node.json`.

---

## Bug #7: Timing-Dependent Test Failure

**File:** `tests/card-store.test.ts`

**Error:** The test `updates an existing card` asserted `updatedAt !== createdAt`, but both `addCard` and `updateCard` executed within the same millisecond, producing identical timestamps.

```
AssertionError: expected '2026-05-19T10:45:41.275Z' not to be '2026-05-19T10:45:41.275Z'
```

**Fix:** Added a 10ms delay between `addCard` and `updateCard`, and captured the `createdAt` timestamp before the update for comparison.

---

## File Inventory

### React Components (18 files)
| File | Purpose |
|------|---------|
| `src/App.tsx` | Root component with lazy-loaded routes |
| `src/main.tsx` | Entry point with service worker registration |
| `src/components/ui/Button.tsx` | Reusable button with variants |
| `src/components/ui/Modal.tsx` | Accessible modal with focus trapping |
| `src/components/ui/Badge.tsx` | Subject/difficulty/age group badges |
| `src/components/ui/ProgressBar.tsx` | Accessible progress bar |
| `src/components/layout/Navigation.tsx` | Sidebar with responsive mobile drawer |
| `src/components/layout/AppLayout.tsx` | Layout with theme application |
| `src/components/cards/FlashCard.tsx` | 3D flip card with swipe support |
| `src/components/cards/CardList.tsx` | Filterable/searchable card list |
| `src/components/cards/CardEditor.tsx` | Card create/edit form |
| `src/components/study/ReviewMode.tsx` | Flip-through review mode |
| `src/components/study/QuizMode.tsx` | Typed answer quiz mode |
| `src/components/study/SpacedRepetitionMode.tsx` | SM-2 confidence rating mode |
| `src/components/dashboard/AnalyticsCharts.tsx` | Progress visualization |
| `src/components/settings/SettingsPage.tsx` | Accessibility & theme settings |
| `src/pages/StudyPage.tsx` | Study mode selector |
| `src/pages/CardManagementPage.tsx` | CRUD + import/export |

### Core Library (4 files)
| File | Purpose |
|------|---------|
| `src/lib/spaced-repetition.ts` | SM-2 algorithm implementation |
| `src/lib/import-export.ts` | JSON/CSV import/export with validation |
| `src/lib/sample-data.ts` | 50+ sample cards across 4 subjects × 3 grades |
| `src/lib/constants.ts` | Centralized configuration |

### State Management (3 files)
| File | Purpose |
|------|---------|
| `src/store/card-store.ts` | Cards + progress + schedule + sessions |
| `src/store/settings-store.ts` | User preferences persisted to IndexedDB |
| `src/store/study-store.ts` | Current study session state |

### Hooks (2 files)
| File | Purpose |
|------|---------|
| `src/hooks/use-flashcard-interaction.ts` | Flip/swipe animation logic |
| `src/hooks/use-keyboard.ts` | Keyboard navigation (Space, arrows, Escape) |

### Tests (4 files)
| File | Tests | Status |
|------|-------|--------|
| `tests/setup.ts` | Test environment setup + mocks | ✅ Updated |
| `tests/spaced-repetition.test.ts` | 10 tests for SM-2 | ✅ Passing |
| `tests/import-export.test.ts` | 18 tests for JSON/CSV | ✅ Passing |
| `tests/card-store.test.ts` | 9 tests for CRUD + review | ✅ Passing |

### Config (8 files)
| File | Purpose |
|------|---------|
| `package.json` | Dependencies & scripts |
| `index.html` | Entry HTML |
| `vite.config.ts` | Vite + Vitest + build config |
| `tsconfig.json` | TypeScript config |
| `tsconfig.node.json` | Node TypeScript config |
| `tailwind.config.js` | Tailwind with custom themes |
| `postcss.config.js` | PostCSS with Tailwind + Autoprefixer |
| `.eslintrc.cjs` | ESLint config |

---

## Quick Reference

### Run Commands
```bash
npm install          # Install all dependencies
npm run dev          # Start dev server at http://localhost:5173
npm test             # Run 37 test cases
npm run build        # Production build
```

### Key Dependencies
- `react` / `react-dom` 18.3 — UI framework
- `react-router-dom` 6.26 — Routing (lazy-loaded)
- `zustand` 4.5 — State management
- `idb-keyval` 6.2 — IndexedDB persistence
- `vitest` 2.0 — Test runner
- `tailwindcss` 3.4 — Styling
- `@vitejs/plugin-react` 4.3 — Vite React plugin

### Architecture Notes
- No external APIs or services — fully offline-capable
- All data stored locally via IndexedDB (COPPA/FERPA-friendly)
- Age-adaptive theming via CSS custom properties and `data-age-group` attribute
- Accessibility: `sr-only`, focus trapping, `aria-*` attributes, keyboard navigation, reduced motion
