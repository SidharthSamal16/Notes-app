# Modern Notes App

A complete mobile-first notes taking application built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Zustand**, **React Router**, and **Lucide React**.

The app starts with an empty local database. There is no demo/mock note data.

## Features

### Notes management
- Create, edit, auto-save, delete, duplicate notes
- Pin/unpin notes
- Favorite notes
- Archive and restore archived notes
- Trash bin with restore and permanent delete
- Empty trash
- Recently viewed timestamps
- Version history with restore

### Rich text + Markdown editor
- Bold, italic, underline
- Headings H1-H3
- Bullet and numbered lists
- Checklists
- Code blocks
- Quotes
- Hyperlinks
- Markdown editing mode
- Preview mode
- Browser undo/redo and toolbar undo/redo
- Word count, character count, reading time estimate

### Organization
- Folders with colors
- Drag notes onto folders
- Drag note cards to reorder
- Categories
- Tags
- Color labels
- Priorities
- Due dates
- Smart filters

### Search
- Instant search across title, HTML content, Markdown, tags, and category
- `#tag` search support
- Tag, folder, category, color, priority, favorite, and date filters
- Highlighted matching text in note cards

### Task notes
- Add/edit/delete task items per note
- Check/uncheck tasks
- Progress indicator
- Due dates and priority on notes
- Archive completed tasks and restore archived tasks

### Dashboard
- Total active notes
- Notes created today
- Archived notes
- Completed tasks
- Favorite notes
- Recent notes
- Favorite notes section

### UX
- Responsive mobile-first design
- Desktop sidebar layout
- Floating action button on mobile
- Dark, light, and system theme support
- Smooth card animations
- Keyboard shortcuts:
  - `Ctrl/Cmd + N`: new note
  - `Ctrl/Cmd + /`: focus search
  - `Ctrl/Cmd + K`: lock app
  - `Ctrl/Cmd + S`: force blur/focus save cycle

### Data storage
- Zustand state management
- localStorage persistence under a namespaced vault key
- Data survives refresh
- JSON import/export for notes, folders, tasks, trash/archive state, and versions

### Security
- Optional local PIN lock
- PIN is hashed with SHA-256 before storage
- App lock screen on reload when enabled

> Browser-only local storage cannot provide the same security guarantees as server-side encryption or OS keychains. Exported JSON files are plain text and should be protected separately.

### PWA
- Web app manifest
- SVG app icons
- Installable standalone app
- Service worker for offline caching after first load
- Mobile home screen support

## Project structure

```txt
src/
├── components/
├── pages/
├── store/
├── hooks/
├── utils/
├── types/
├── data/
└── App.tsx
```

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## Production build

```bash
npm run build
```

This runs TypeScript checks and creates a production bundle in `dist/`.

Verified build command:

```bash
npm run build
```

Result: successful TypeScript + Vite production build.

## Preview production build

```bash
npm run preview
```

## Deployment

The generated `dist/` directory can be deployed to any static hosting provider.

### Vercel

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`

### Static server

```bash
npm run build
npx serve dist
```

## Notes about data

- New users start with zero notes and zero folders.
- All application data is stored locally in the browser via Zustand persistence.
- Import/export uses a versioned JSON payload for backup and migration.
- Clearing browser site data will remove the notes unless exported first.
