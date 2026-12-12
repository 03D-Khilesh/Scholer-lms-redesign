# 🎓 Scholera — Learning Management System

A modern university LMS prototype built with **Next.js, React, and TypeScript**, focused on simplifying course module management, learning material discovery, and academic communication.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-Not%20Specified-lightgrey)](#)

## 🚀 Live Demo

**Experience Scholera:** [Open Live Website](https://scholer-lms-redesign.vercel.app/)

- [Overview Dashboard](https://scholer-lms-redesign.vercel.app/)
- [Course Modules](https://scholer-lms-redesign.vercel.app/modules)
- [Announcements](https://scholera-lms-redesign.vercel.app/announcements)

---

## ✨ Features

- 📊 **Overview Dashboard**
  - Live-synced course statistics (active courses, modules, learning materials, and student cohort).
  - Quick access to course modules, recent materials preview, and latest announcements.
  - Synced Professor and Student Preview modes.

- 📚 **Course Module Management**
  - Create, publish, and delete course modules (with confirmation dialog and material count disclaimer).
  - Expandable accordion module cards with **Expand All / Collapse All** controls.
  - Real-time search across module titles, descriptions, and nested material filenames.
  - Filter by `All`, `Published`, and `Draft` (instructor-only).

- 📁 **Learning Materials & In-App Preview**
  - Support for PDF, PPT/PPTX, DOC/DOCX, and video (`MP4`, `MOV`) materials with clear metadata.
  - Interactive **Resource Preview Modal**:
    - Live `<iframe>` / `<video>` preview for newly uploaded PDFs and videos.
    - Interactive multi-slide deck viewer for PPT/PPTX files.
    - Simulated video player and structured document sheet for built-in course materials.
    - One-click file or study-summary download.
  - Upload validation (20 MB size limit and allowed file-type checks).
  - Simulated upload failure toggle with clear error messaging and one-click **Retry**.
  - Individual material deletion with confirmation modal.

- 📢 **Announcements**
  - Create and edit course announcements with `Published`, `Draft`, and `Scheduled` statuses.
  - **Pin / Unpin** toggle with active highlight and `PinOff` indicator.
  - Student unread badges and read-on-open behavior.
  - Detail view modal and deletion confirmation dialog.

- 👨‍🏫 **Professor / Student Experience**
  - Persistent **Professor / Student Preview** toggle synced across Overview, Modules, and Announcements.
  - Student Preview automatically hides drafts, creation forms, deletion buttons, and simulation presets.

- 🧪 **Course Scale Simulation**
  - **Large Course:** 16 modules, 108 learning materials, and a 200-student cohort.
  - **Starter Course:** 5 modules, 7 materials, and 24 students.
  - **Empty Course:** 0 modules with guided empty-state actions.

- 💾 **Prototype Persistence**
  - Browser `localStorage` persistence for module lists and active Professor/Student role across routes and page refreshes.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| Next.js 16 | App Router & static page prerendering |
| React 19 | Modular UI components & state management |
| TypeScript 5 | Type safety |
| CSS + Tailwind CSS v4 | Layout, tokens, and responsive styling |
| Lucide React | Interface icons |
| LocalStorage | Client-side module & role persistence |
| Vercel | Deployment |

---

## 📸 Screenshots

Add project screenshots in the `docs/screenshots/` directory and reference them here.

### Overview Dashboard

![Scholera Overview](docs/screenshots/overview.png)

### Course Modules

![Scholera Modules](docs/screenshots/modules.png)

### Announcements

![Scholera Announcements](docs/screenshots/announcements.png)

---

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/03D-Khilesh/Scholer-lms-redesign.git
```

Navigate to the project:

```bash
cd Scholer-lms-redesign
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```text
scholera-lms/
├── app/
│   ├── announcements/
│   │   └── page.tsx
│   ├── components/
│   │   ├── AppShell.tsx
│   │   ├── ConfirmDeleteModal.tsx
│   │   ├── ModuleCard.tsx
│   │   └── ResourcePreviewModal.tsx
│   ├── lib/
│   │   ├── course-datasets.ts
│   │   └── use-persisted-state.ts
│   ├── modules/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── public/
├── RESEARCH_AND_DESIGN_RATIONALE.md
├── package.json
└── README.md
```

---

## 🔍 Research & Design Rationale

The redesign draws from a comparative UX audit of established learning management systems:

- **Canvas LMS:** Linear, collapsible module hierarchy and clear status visibility.
- **Moodle:** Top-level course organization and dedicated announcement communication.
- **Blackboard Learn Ultra:** Clean file-type presentation and first-class Instructor / Student Preview workflows.

The interface prioritizes streamlined navigation, flat 1-level material discovery, clear publishing states, and confirmation guardrails around destructive actions.

Read the full comparative audit and design rationale in [`RESEARCH_AND_DESIGN_RATIONALE.md`](./RESEARCH_AND_DESIGN_RATIONALE.md).

---

## ⚠️ Prototype Limitations

This project is a frontend UI/UX prototype rather than a production LMS backend:

- Uploaded files are stored in browser session memory (`blob:` URLs) and metadata in `localStorage`; no cloud file storage is connected, so live file previews reset after a full page reload.
- Built-in course materials display interactive simulated previews (slide decks, video preview stage, and summary sheets).
- Upload failure is simulated for error-recovery demonstration.
- Scheduled announcements store a `Scheduled` status in session state without a background publishing cron.
- The 200-student cohort and starter/large-course datasets are simulated data.
- `localStorage` data is browser-specific and does not synchronize across users or devices.

---

## 👨‍💻 Author

**Khilesh Dhuria**

GitHub: [@03D-Khilesh](https://github.com/03D-Khilesh)

---

Built as a UI/UX design internship take-home assignment for Scholera.
