# Flashcard App - Memory & Change Log

## Project Overview
A web-based flashcard learning application built with React 18 / TypeScript / Vite / Tailwind CSS / Zustand + IndexedDB. Targets students from elementary through high school with age-adaptive theming and accessibility features.

---

## Issues Fixed & Changes Made

### 🟡 Session 1: Initial Project Setup (Scaffolding)
**Files Created:** ~30+ files covering the full project structure
- `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`
- `tailwind.config.js`, `postcss.config.js`, `.eslintrc.cjs`, `.prettierrc`
- `src/types/index.ts`, `src/lib/constants.ts`
- `src/lib/spaced-repetition.ts` (SM-2 algorithm), `src/lib/import-export.ts` (JSON/CSV), `src/lib/sample-data.ts` (50+ cards)
- `src/store/card-store.ts`, `src/store/settings-store.ts`, `src/store/study-store.ts`
- `src/hooks/use-flashcard-interaction.ts`, `src/hooks/use-keyboard.ts`
- `src/components/ui/Button.tsx`, `Modal.tsx`, `Badge.tsx`, `ProgressBar.tsx`
- `src/components/layout/Navigation.tsx`, `AppLayout.tsx`
- `src/components/cards/FlashCard.tsx`, `CardList.tsx`, `CardEditor.tsx`
- `src/components/study/ReviewMode.tsx`, `QuizMode.tsx`, `SpacedRepetitionMode.tsx`
- `src/components/dashboard/AnalyticsCharts.tsx`, `src/components/settings/SettingsPage.tsx`
- `src/pages/HomePage.tsx`, `StudyPage.tsx`, `CardManagementPage.tsx`, `DashboardPage.tsx`
- `src/App.tsx`, `src/main.tsx`, `src/index.css`
- `public/manifest.json`, `public/sw.js` (PWA)
- `tests/setup.ts`, `tests/spaced-repetition.test.ts`, `tests/import-export.test.ts`, `tests/card-store.test.ts`
- `README.md`

---

### 🟡 Session 2: Fixed 7 Bugs (Test Failures + White Screen - Part 1)

#### Bug 1: Naming collision in `card-store.ts` & `settings-store.ts`
- **Problem:** Zustand's `set`/`get` functions shadowed `idb-keyval`'s `set`/`get` imports, causing persistence to silently fail.
- **Fix:** Renamed idb-keyval imports to `idbGet`, `idbSet`, `idbDel`.

#### Bug 2: Vite config using wrong import for tests
- **Problem:** `import { defineConfig } from 'vite'` — the `test` property belongs to Vitest.
- **Fix:** Changed to `import { defineConfig } from 'vitest/config'`.

#### Bug 3: Test setup IndexedDB mock too basic
- **Problem:** Mocked `indexedDB.open` but `idb-keyval`'s internal promise wrapping didn't fire `onsuccess`, so all idb-keyval promises hung.
- **Fix:** Rewrote using `vi.mock('idb-keyval', ...)` with a simple in-memory `Map`.

#### Bug 4: Unused refs in `use-flashcard-interaction.ts`
- **Problem:** `swipeStartX` and `isSwiping` refs triggered `noUnusedLocals: true` errors.
- **Fix:** Removed the unused refs.

#### Bug 5: Duplicate event handler in `FlashCard.tsx`
- **Problem:** `{...flipButtonProps}` spread overrode the descriptive `aria-label` and duplicated `onClick`.
- **Fix:** Removed the spread, set `aria-pressed` directly. Also removed unused `flipButtonProps` destructuring.

#### Bug 6: Missing `composite: true` in `tsconfig.node.json`
- **Problem:** The root `tsconfig.json` references `tsconfig.node.json`, which requires `"composite": true`.
- **Fix:** Added `"composite": true` to `tsconfig.node.json`.

#### Bug 7: Timing-dependent test failure
- **Problem:** `addCard` and `updateCard` executed within the same millisecond, so timestamps were identical in the assertion.
- **Fix:** Added 10ms delay between `addCard` and `updateCard` in the test.

---

### 🟡 Session 3: Fixed White Screen - Part 2 (ErrorBoundary + Critical CSS)

#### Change 1: New `src/components/ErrorBoundary.tsx`
- Class component that catches React render errors and displays them visually.
- Shows error message, stack trace, and "Reload App" button.
- Uses hardcoded inline styles explicitly (works even if Tailwind/CSS fails).

#### Change 2: Updated `src/main.tsx`
- Wraps `App` in `<ErrorBoundary>`.
- Added global `error` and `unhandledrejection` event listeners for console logging.
- Removes `#app-loader` element before React mounts.
- Null-check on `#root` element with inline HTML fallback.

#### Change 3: Updated `index.html`
- Added inline critical CSS (`background-color`, `color`) — page is NEVER pure white.
- Added `<div id="app-loader">Loading Flashcard App...</div>` — visible before JS loads.
- Separated from `#root` so it can be cleanly removed when React mounts.
- (Previously used `#root::before` pseudo-element which persisted and overlayed app content.)

---

### 🟡 Session 4: Fixed White Screen - Part 3 (cards.map root cause)

#### Bug: `cards.map is not a function` in `HomePage.tsx:125`
- **Error from Chrome:**
  ```
  HomePage.tsx:125 Uncaught TypeError: cards.map is not a function
      at HomePage (HomePage.tsx:125:34)
  ```
- **Root cause:** `cards` was not an array when accessed in JSX. The store's `initialize` function used `cards ?? []` which only catches `null`/`undefined`, but IndexedDB returned something non-null that wasn't an array.
- **Fix 1 (HomePage.tsx):** Changed from direct destructuring `const { cards } = useCardStore()` to:
  ```tsx
  const store = useCardStore();
  const cards = Array.isArray(store.cards) ? store.cards : [];
  ```
- **Fix 2 (card-store.ts):** Strengthened `initialize` to use type-safe checks:
  ```tsx
  cards: Array.isArray(cards) ? cards : [],
  progress: typeof progress === 'object' && progress !== null ? progress : {},
  schedule: typeof schedule === 'object' && schedule !== null ? schedule : {},
  sessions: Array.isArray(sessions) ? sessions : [],
  sampleLoaded: !!sampleLoaded,
  ```

---

## File Inventory (Current)

### Config Files
| File | Purpose |
|------|---------|
| `package.json` | Dependencies & scripts |
| `index.html` | Entry point with critical CSS + loader |
| `vite.config.ts` | Vite + Vitest config |
| `tsconfig.json` | TypeScript config for src/tests |
| `tsconfig.node.json` | TypeScript config for vite.config (composite) |
| `tailwind.config.js` | Tailwind with custom animations & themes |
| `postcss.config.js` | PostCSS with Tailwind + Autoprefixer |
| `.eslintrc.cjs` | ESLint rules |
| `.prettierrc` | Prettier formatting |

### Public (PWA)
| File | Purpose |
|------|---------|
| `public/manifest.json` | PWA manifest |
| `public/sw.js` | Service worker |
| `public/icon-192.svg` | App icon (192x192) |
| `public/icon-512.svg` | App icon (512x512) |
| `public/vite.svg` | Favicon |

### Source - Types & Lib
| File | Purpose |
|------|---------|
| `src/types/index.ts` | All TypeScript types/interfaces |
| `src/lib/constants.ts` | SM-2 params, storage keys, defaults |
| `src/lib/spaced-repetition.ts` | SM-2 algorithm (calculateNextReview, getDueCards) |
| `src/lib/import-export.ts` | JSON/CSV import/export with validation |
| `src/lib/sample-data.ts` | 50+ sample cards (4 subjects × 3 grades) |

### Source - Store (Zustand)
| File | Purpose |
|------|---------|
| `src/store/card-store.ts` | Card CRUD, persistence, spaced repetition |
| `src/store/settings-store.ts` | User preferences, age-adaptive theming |
| `src/store/study-store.ts` | Active study session state |

### Source - Hooks
| File | Purpose |
|------|---------|
| `src/hooks/use-flashcard-interaction.ts` | Flip animation, swipe gestures, keyboard |
| `src/hooks/use-keyboard.ts` | Global keyboard shortcuts |

### Source - UI Components
| File | Purpose |
|------|---------|
| `src/components/ErrorBoundary.tsx` | Error boundary (catches render crashes) |
| `src/components/ui/Button.tsx` | Reusable button (primary/secondary/ghost) |
| `src/components/ui/Modal.tsx` | Accessible modal (focus trap, ESC close) |
| `src/components/ui/Badge.tsx` | Subject, difficulty, age group badges |
| `src/components/ui/ProgressBar.tsx` | Animated progress bar |

### Source - Feature Components
| File | Purpose |
|------|---------|
| `src/components/layout/Navigation.tsx` | Sidebar nav with mobile drawer |
| `src/components/layout/AppLayout.tsx` | Main layout wrapper + Outlet |
| `src/components/cards/FlashCard.tsx` | 3D flip card animation |
| `src/components/cards/CardList.tsx` | Searchable/filterable card grid |
| `src/components/cards/CardEditor.tsx` | Card create/edit form |
| `src/components/study/ReviewMode.tsx` | Flip-through study mode |
| `src/components/study/QuizMode.tsx` | Typed-answer quiz mode |
| `src/components/study/SpacedRepetitionMode.tsx` | SM-2 spaced repetition mode |
| `src/components/dashboard/AnalyticsCharts.tsx` | Mastery, streaks, history |
| `src/components/settings/SettingsPage.tsx` | Age group, accessibility, theme |

### Source - Pages
| File | Purpose |
|------|---------|
| `src/pages/HomePage.tsx` | Landing page with quick actions & stats |
| `src/pages/StudyPage.tsx` | Study mode router |
| `src/pages/CardManagementPage.tsx` | Card CRUD management |
| `src/pages/DashboardPage.tsx` | Progress analytics |

### Source - Root
| File | Purpose |
|------|---------|
| `src/App.tsx` | Root component with routing |
| `src/main.tsx` | Entry point with ErrorBoundary + loader removal |
| `src/index.css` | Tailwind + CSS variables + themes + animations |
| `src/vite-env.d.ts` | Vite type declarations |

### Tests (37 test cases, all passing)
| File | Tests |
|------|-------|
| `tests/setup.ts` | Mock idb-keyval with in-memory Map |
| `tests/spaced-repetition.test.ts` | 10 tests (SM-2 algorithm) |
| `tests/import-export.test.ts` | 17 tests (JSON/CSV import/export) |
| `tests/card-store.test.ts` | 10 tests (CRUD, progress, spaced repetition) |

---

## Architecture Notes

### Data Flow
1. **Zustand stores** hold all state in memory
2. **idb-keyval** persists to IndexedDB for offline access
3. All idb-keyval calls are wrapped in try/catch with `console.warn` fallback
4. `initialize` loads persisted data on app startup
5. The `card-store.ts` `initialize` function validates loaded data types (`Array.isArray`, `typeof`)

### Spaced Repetition (SM-2)
- New cards start with EF=2.5, interval=1 day
- Correct (rating ≥ 3): increases interval progressively
- Incorrect (rating < 3): resets repetitions, sets interval=1
- EF adjusted: `EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))`
- EF clamped between 1.3 and 3.0

### Accessibility
- WCAG 2.1 AA focused
- Focus trapping in modal
- `sr-only` text for screen readers
- Dyslexia-friendly font toggle
- High contrast mode
- Reduced motion mode
- Keyboard navigation

### Age-Adaptive Theming
| Group | Primary Color | Background |
|-------|--------------|------------|
| Elementary | `#ec4899` (pink) | `#fdf2f8` |
| Middle | `#6366f1` (indigo) | `#ffffff` |
| High | `#64748b` (slate) | `#f8fafc` |

---

### 🟡 Session 5: Fixed Quiz Mode Crash + Service Worker Cache + Loader Fix

#### Bug 8: `FlashCard` naming collision in study components
- **Error from Vite:**
  ```
  [plugin:vite:react-babel] Identifier 'FlashCard' has already been declared. (9:9)
  ```
- **Root cause:** All 3 study mode files (`ReviewMode.tsx`, `QuizMode.tsx`, `SpacedRepetitionMode.tsx`) imported `FlashCard` as both a **type** from `../../types` and a **React component** from `../cards/FlashCard`. Babel's parser rejects duplicate identifier names.
- **Fix:** Renamed the type import with `as FlashCardType`:
  ```tsx
  // Before:
  import type { FlashCard } from '../../types';
  import { FlashCard } from '../cards/FlashCard';

  // After:
  import type { FlashCard as FlashCardType } from '../../types';
  import { FlashCard } from '../cards/FlashCard';
  ```
- Updated `cards: FlashCard[]` to `cards: FlashCardType[]` in all 3 files.

#### Bug 9: Service worker serving cached buggy JavaScript
- **Problem:** Old service worker (`flashcard-app-v1`) cached `index.html` referencing old JS filenames. Even after clearing Vite's cache and restarting the dev server, the service worker intercepted requests and served the old cached bundle — causing the white screen.
  - User reported: "text on the left of the browser that vanishes instantly" — old cached app briefly showing before crashing.
- **Fix 1 (public/sw.js):** 
  - Bumped cache name to `flashcard-app-v2` to force re-download
  - Changed HTML navigation to **network-first** strategy (instead of cache-first)
  - Added `self.clients.claim()` so new SW takes control immediately
  - Clean up ALL old caches on activation
- **Fix 2 (src/main.tsx):**
  - Unregisters ALL existing service workers before registering the new one
  - Changed from `.catch()` to try/catch with `await`

#### Change 4: Loader now removed after React mounts (not before)
- **Problem:** `main.tsx` was removing the `#app-loader` BEFORE calling `ReactDOM.createRoot().render()`. If React crashed during mount, the page had nothing visible.
- **Fix:** 
  - `main.tsx` no longer removes the loader — passes `onMounted` callback to `<App>`
  - `App.tsx` accepts `onMounted` prop and calls it in a `useEffect` after first successful render
  - If React crashes, the "Loading Flashcard App..." text stays visible instead of a white screen

---

## Quick Reference

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at localhost:5173
npm test             # Run all 37 tests
npm run build        # Production build (tsc + vite)
npm run preview      # Preview production build
```

### Troubleshooting White Screen
If app shows only white/blank:
1. Press **Ctrl+Shift+R** (hard refresh) — bypasses service worker cache
2. Or open **F12 > Application > Service Workers > Unregister** then refresh
3. Open **F12 Console** — check for error messages
4. The ErrorBoundary should now show a red error box with details
5. If nothing at all: check `npm install` was run, check terminal for Vite errors
6. The `#app-loader` text should appear briefly before React mounts

### Service Worker Issues
If you see old cached content:
1. **Hard refresh** with `Ctrl+Shift+R` (bypasses service worker)
2. Or manually unregister: **F12 > Application > Service Workers > Unregister**
3. The app now automatically unregisters old service workers on page load
4. Cache version bumped to `v2` — new SW will download fresh files
