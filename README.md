# 📚 Flashcard App

An interactive, web-based flashcard application for students from elementary through secondary school (ages 6–18). Built with React, TypeScript, Vite, and Tailwind CSS.

## 🎯 Features

### Study Modes
- **Review Mode** 👀 - Flip through cards at your own pace
- **Quiz Mode** ✍️ - Type answers and get instant, constructive feedback
- **Spaced Repetition** 🧠 - SM-2 algorithm optimizes review timing for long-term retention

### Content Management
- Create, edit, and delete flashcards
- Import/export JSON and CSV with validation
- 50+ preloaded sample cards across Math, Science, Language Arts, and History
- Tagged by grade band (K-5, 6-8, 9-12) and difficulty

### Progress & Analytics
- Track mastery per card and study streaks
- Visual dashboard with progress charts
- Weekly review summaries
- Session history

### Accessibility (WCAG 2.1 AA)
- Dyslexia-friendly font toggle (OpenDyslexic)
- High contrast mode
- Reduced motion support
- Screen reader optimized
- Full keyboard navigation
- Focus trapping in modals

### Age-Adaptive Theming
- **Elementary (K-5):** Soft pastels, large text, icon-heavy UI
- **Middle School (6-8):** Balanced layout with progress tracking
- **High School (9-12):** Academic theme with advanced features

### Privacy & Safety
- **Zero data collection by default** - all progress stored locally
- COPPA/FERPA-friendly design
- Content-agnostic - educators can use any subject or language
- No ads, trackers, or third-party analytics

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite 5 | Build tool & dev server |
| Tailwind CSS 3 | Styling |
| Zustand | State management |
| IndexedDB (idb-keyval) | Offline persistence |
| React Router 6 | Routing |
| Vitest | Testing |
| Testing Library | Component testing |

## 📦 Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd flashcard-app

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Lint source code |
| `npm run format` | Format code with Prettier |

## 🏗️ Architecture

```
flashcard-app/
├── public/              # Static assets & PWA files
│   ├── manifest.json
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── cards/       # FlashCard, CardList, CardEditor
│   │   ├── dashboard/   # AnalyticsCharts
│   │   ├── layout/      # AppLayout, Navigation
│   │   ├── settings/    # SettingsPage
│   │   ├── study/       # ReviewMode, QuizMode, SpacedRepetitionMode
│   │   └── ui/          # Button, Modal, Badge, ProgressBar
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Core logic
│   │   ├── constants.ts
│   │   ├── spaced-repetition.ts
│   │   ├── import-export.ts
│   │   └── sample-data.ts
│   ├── pages/           # Route pages (lazy-loaded)
│   ├── store/           # Zustand stores
│   └── types/           # TypeScript type definitions
├── tests/               # Test files
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json
```

### Key Design Decisions

1. **SM-2 Spaced Repetition**: Implements the SuperMemo-2 algorithm with pedagogical rationale documented in code comments. The algorithm optimizes review intervals based on confidence ratings (0-5).

2. **State Management**: Zustand stores are used for their simplicity and TypeScript support. Data is persisted to IndexedDB via `idb-keyval` for offline access without requiring backend services.

3. **Age-Adaptive UI**: CSS custom properties dynamically adjust colors, fonts, and spacing based on the selected age group. The theme system is entirely CSS-based for performance.

4. **Accessibility-First**: All interactive components are keyboard-accessible with ARIA attributes. Focus trapping, reduced motion, and high contrast modes are first-class features.

5. **Zero Dependencies**: All data stays on the user's device. No external APIs, analytics, or tracking services are required.

## 📚 Pedagogical Approach

### Active Recall
Flashcards present a question (front) and require the student to recall the answer before flipping. This active retrieval strengthens neural pathways better than passive review.

### Spaced Repetition
The SM-2 algorithm schedules reviews at optimal intervals based on the spacing effect - information is better retained when reviews occur just before it would be forgotten.

### Metacognition
Confidence rating (0-5) encourages students to self-assess their knowledge, developing metacognitive awareness of their learning progress.

### Constructive Feedback
Incorrect answers show the correct answer with an optional hint, turning mistakes into learning opportunities without negative reinforcement.

## 🏫 Classroom Deployment

### Option 1: Static Hosting
```bash
npm run build
# Deploy the `dist` folder to any static host:
# - GitHub Pages
# - Netlify
# - Vercel
# - AWS S3
# - Any web server
```

### Option 2: Self-Hosted Server
```bash
npm run build
npx serve dist -l 3000
```

### Teacher Tips
1. **Custom Content**: Use the import feature to add your own cards in any subject or language
2. **Grade-Level Filtering**: Filter cards by age group (K-5, 6-8, 9-12) for differentiated instruction
3. **Progress Monitoring**: Use the dashboard to identify struggling students and topics
4. **No Account Needed**: Students can use the app immediately without signing up
5. **Offline First**: The app works without internet after the initial load

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage report
npx vitest run --coverage
```

Core logic tested:
- SM-2 spaced repetition algorithm
- Card CRUD operations
- Import/export (JSON & CSV)
- Validation logic

## 📝 Extension Guide

### Adding New Subjects
1. Add the subject to `src/types/index.ts`
2. Add the label in `src/components/ui/Badge.tsx`
3. Add the option in `src/components/cards/CardEditor.tsx`
4. Add sample cards in `src/lib/sample-data.ts`

### Custom Themes
Modify CSS variables in `src/index.css` or add new data attributes:
```css
[data-age-group='custom'] {
  --color-primary: #your-color;
  --color-bg: #your-bg;
}
```

## 📄 License

Educational use - MIT License

## 🤝 Contributing

Contributions welcome! Please ensure:
- Tests pass (`npm test`)
- TypeScript compiles (`npm run build`)
- Accessibility guidelines are followed
