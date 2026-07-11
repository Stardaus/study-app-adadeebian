# Session Summary - Study App AdaDebian

This file tracks the progress, issues, design decisions, and status of the Study App AdaDebian project.

---

## 📅 Last Updated
- **Date**: 2026-07-11
- **Status**: Core PWA Application fully implemented and compiling successfully!

---

## 🎯 Project Overview
**Study App AdaDebian** is a gamified educational Progressive Web App (PWA) designed for Year 2 Islamic school subjects (KAFA/UPKK syllabus in Malaysia) in Bahasa Malaysia. It uses textbook resource PDFs to generate structured content and diagnostic practice questions.

### 📚 Available Resources (`docs/pdf-books/`)
1. `akhlak-tahun2.pdf`
2. `bahasaArab-tahun2.pdf`
3. `fiqah-tahun2.pdf`
4. `hafazan-tahun2.pdf`
5. `jawi-tahun2.pdf`
6. `tauhid-tahun2.pdf`

---

## 🚀 Progress & Solved Issues
- [x] **Project Initialization**: Workspace set up.
- [x] **Memory Synchronization**: Configured project instructions in `GEMINI.md`, `AGENTS.md`, and `.gemini/system.md`.
- [x] **Syllabus Compilation**: All 6 subjects compiled into Markdown outlines under `/docs/syllabus-md/`.
- [x] **Scaffold PWA Codebase**: Initialized the React + Vite + TypeScript project, resolved npm dependency caches.
- [x] **Custom Logo**: Generated a custom children-friendly Islamic study logo asset (`public/logo.jpg`) to replace default icons.
- [x] **Dynamic Syllabus Compiler**: Created `scripts/parse-syllabus.cjs` which compiles all MD syllabus outlines into a single unified JSON (`src/data/syllabus.json`, 127KB) containing all subjects, lessons, components, flashcards, vocab, and question configurations.
- [x] **Local DB & Sync Engine**:
  - Coded the Offline P2P Sync Engine in `src/utils/syncEngine.ts` (logs compressed into small string payloads <3KB with chronological de-duplicated log merging).
  - Built `src/context/AppContext.tsx` for multi-profile LocalStorage state, Mastery score calculations, and weighted-random adaptive component prioritization.
- [x] **Dynamic Question Generator**: Coded `src/utils/questionGenerator.ts` which automatically generates context-appropriate Multiple Choice, Jawi/Arabic Matching, Ordering (sequence steps or surah verses), and Fill-in-the-blank questions based on the syllabus.
- [x] **PWA Application Views**:
  - `ProfileSelect`: Create and select profile with cute emojis.
  - `Dashboard`: Subject grid progress, statistics, and adaptive "Cabaran Hari Ini" weak-spot practice suggestions.
  - `SubjectDetail`: Outline of lessons/components, mastery metrics, and study/practice/test triggers.
  - `StudyView`: 3D card flipping flashcards with self-assessment (Tahu/Tidak Tahu).
  - `PracticeView`: Adaptive practice session with active question checking (MC, matching, ordering) and instant correction.
  - `TestView`: Standard subject exams with no instant feedback, generating score certificates and honors rank (Mumtaz, Jayyid, etc.) upon submission.
  - `SyncView`: 2-way handshake QR sync screen with canvas rendering, camera scanning (jsQR), and manual copy-paste backup.
- [x] **Responsive Shell & Theme**: Added navbar/footer shell, Outfit/Jakarta fonts, custom scrollbars, and Light/Dark mode toggling.
- [x] **Progressive Web App (PWA) Offline Capability**: Set up `manifest.json` and a caching Service Worker `sw.js` for 100% offline client-side execution.

---

## 🔍 Current Issues & Recommended Next Steps
1. **PWA Installation Prompt**: Add a nice banner on the dashboard to prompt mobile users to install the app as a standalone web app.
2. **Audio/Recitation Support**: Add audio buttons to Hafazan surah flashcards so children can listen to verses offline.
3. **P2P Sync Field Testing**: Conduct physical network tests scanning the generated QR codes between two phones/browsers to gather UX feedback on camera responsiveness.

---

## 💡 Important Design Decisions & Notes
- **App Language**: The user interface and questions are in **Bahasa Malaysia**, while developer discussion is in **English**.
- **Self-contained Bundling**: The entire curriculum (lessons, components, cards) is pre-compiled at build time into `syllabus.json`. No API backend is required; the app runs completely standalone offline.
- **Sync Limit**: QR codes hold <3KB of data. Logs are packed using compact epochs and short-keys, making 100+ entry logs fit under 1.8KB.
- **Zero-Dependency Scanner**: Scanning is performed locally with the pure-JS `jsQR` library using canvas capture, avoiding complex native wrappers.
