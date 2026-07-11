# Domain Context - Study App AdaDebian

This document defines the core domain model, glossary, and language boundaries for the Study App AdaDebian project.

---

## 📖 Glossary & Ubiquitous Language

### 📚 Curriculum (Kurikulum)
The educational structure of the app, based on Year 2 Islamic school subjects.

*   **Subject (Subjek)**: A primary field of study (e.g., *Fiqah*, *Tauhid*, *Jawi*, *Bahasa Arab*, *Akhlak*, *Hafazan*).
*   **Lesson (Pelajaran)**: A main chapter or learning unit within a Subject.
*   **Component (Bahagian / Konsep)**: A granular sub-chapter or specific educational concept within a Lesson (e.g., inside the Lesson "Wuduk", a Component could be "Rukun Wuduk" or "Syarat Sah Wuduk").

### ✏️ Assessment & Learning (Penilaian & Pembelajaran)
How the child interacts with the curriculum.

*   **Question (Soalan)**: An individual quiz item linked to a specific Component.
*   **Question Type (Jenis Soalan)**: The presentation format of a Question:
    *   `multiple-choice` (Aneka Pilihan): Text-based choices for facts or definitions.
    *   `fill-in-the-blank` (Isi Tempat Kosong): Text input for statements or key terms.
    *   `ordering` (Susun Urutan): Arranging steps (e.g., wuduk) or text blocks (e.g., lines of a du'a) in order.
    *   `matching` (Suai Padan): Connecting terms to their correct meanings/categories.
*   **Flashcard (Kad Imbasan)**: A self-assessed study card representing a Component. The child reads it, flips it, and clicks either "Tahu" (Know) or "Tidak Tahu" (Don't Know).
*   **Mastery Score (Penguasaan)**: A numerical percentage (0% to 100%) tracking how well a child has mastered a specific Component based on objective Practice results.

### ⚙️ Synchronization (Penyelarasan)
How user progress is shared between devices.

*   **Activity Log (Log Aktiviti)**: An append-only, timestamped list of all practices and tests completed by the child.
*   **Merge (Gabung)**: The process of combining activity logs from two different devices by timestamp de-duplication and recalculating Component Mastery chronologically.
*   **Sync Handshake (Jabat Tangan Penyelarasan)**: The two-way QR code scanning flow that brings both devices to the same merged state.

---

## 🛠️ App Modes (Mod Aplikasi)
The app is divided into three distinct environments for the student:
1.  **Study Mode (Mod Belajar)**: Flashcard-based self-study (does not affect objective Mastery rankings).
2.  **Practice Mode (Mod Latihan)**: Adaptive, question-based study that updates Component Mastery. Weaker components (lower Mastery scores) are prioritized using a weighted-random selector.
3.  **Test Mode (Mod Ujian)**: A standardized exam testing all components equally to gauge overall progress and determine the student's rank/score.
