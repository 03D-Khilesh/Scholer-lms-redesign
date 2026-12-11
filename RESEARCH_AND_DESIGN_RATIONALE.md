# Scholera LMS — Research & Design Rationale

**Course Context:** `DESIGN 204 · User Interface Design` (16-week semester · 16 modules · 108 learning materials · 200-student cohort)  
**Scope:** Comparative UX research across **Canvas**, **Moodle**, and **Blackboard**, and how those findings shaped Scholera's `/` Overview, `/modules`, and `/announcements` experiences.

---

## 1. Research Goal

Before designing Scholera's module management and announcement workflows, we audited three widely adopted LMS platforms to understand how they handle:
- **Course navigation & hierarchy** at full-semester scale (15+ modules, 100+ files)
- **Instructor authoring vs. student consumption** (drafts, publishing, pinning, scheduling)
- **Clarity & error prevention** during repetitive management tasks (uploads, previews, deletions)

Our goal was to keep the predictable, week-by-week mental model that students and faculty already trust, while removing visual clutter, buried settings, and accidental-action traps.

---

## 2. Competitive LMS Audit

### 2.1 Canvas — Modules & Course Navigation

> **Screenshot:** `[Insert Canvas Modules & Course Navigation screenshot here]`  
> *(Suggested capture: Canvas Free-for-Teacher or Instructure Canvas Guides → "Modules" & "Course Navigation" view)*

- **What works well**
  - **Linear weekly/unit modules:** Collapsible module cards give a clear chronological sequence (`Week 01` → `Week 16`) with visible Published/Unpublished status indicators.
  - **Expand/Collapse discipline:** Instructors and students can collapse completed weeks so a 16-week course remains scannable.
- **What is confusing**
  - **Dual-navigation overload:** Canvas pairs a global left rail with a long, text-heavy course sub-navigation list (10–15 links like Home, Syllabus, Modules, Files, Pages, Assignments, Quizzes, Discussions), often leading to duplicate paths to the same PDF.
  - **Tiny icon-only controls:** Publish status (green checkmark vs. circle-slash) and three-dot menus sit close together with low visual contrast, making status scanning and accidental edits/deletions error-prone.
  - **Full-page hops to inspect files:** Clicking a material frequently navigates away from the module list or forces a download before an instructor can verify the right file was uploaded.
- **What Scholera adopted or improved**
  - **Adopted:** Collapsible numbered module cards (`01`, `02`, ...) with explicit `Published` / `Draft` badges and an **Expand all / Collapse all** control in `/modules`.
  - **Improved:** Reduced workspace navigation to a single, focused left sidebar (`Overview`, `Modules`, `Announcements`, plus planned stubs) with clear active states (`AppShell`), and added an in-context **Resource Preview Modal** (`Preview` / `View material`) for slides, PDFs, docs, and videos without leaving the module list.

---

### 2.2 Moodle — Course Content Organization & Announcements

> **Screenshot:** `[Insert Moodle Course Topics & Announcements Forum screenshot here]`  
> *(Suggested capture: `sandbox.moodledemo.net` → Teacher view with "Edit mode" on & "Announcements" forum)*

- **What works well**
  - **Top-anchored Announcements:** Moodle surfaces the Announcements forum right at the top of the course flow, signaling high-priority instructor updates.
  - **Section-level modularity:** Topic/week sections cleanly separate readings, slides, and activities, with granular visibility control ("Hide from students").
- **What is confusing**
  - **Edit-mode visual explosion:** Toggling Moodle's "Edit mode" floods every section and item with dense action links, drag handles, and dropdowns—making a 100+ material course feel overwhelming.
  - **Forum-style announcements:** Because Moodle treats Announcements as a specialized forum thread, composing, scheduling, and pinning updates involves multi-screen forms rather than a clean communication feed with clear status (`Published`, `Draft`, `Scheduled`).
  - **Weak empty-state guidance:** Newly created or empty courses often present bare placeholder boxes ("Topic 1", "Topic 2") without clear next actions.
- **What Scholera adopted or improved**
  - **Adopted:** A clear separation between **Course Modules** (`/modules`) and **Announcements** (`/announcements`), plus an **Overview** dashboard (`/`) that summarizes module, material, student, and course counts in one place.
  - **Improved:** Replaced cluttered "Edit mode" menus with a clean **Professor / Student Preview** toggle synced across routes (`scholera:role`), built a dedicated announcement lifecycle (`Published`, `Draft`, `Scheduled`, plus highlighted **Pin / Unpin** toggle and unread indicators for students), and added a clear **Empty Course** state with direct "Create first module" guidance for instructors.

---

### 2.3 Blackboard (Learn Ultra) — Learning Materials & Student Experience

> **Screenshot:** `[Insert Blackboard Learn Ultra Course Content & Student Preview screenshot here]`  
> *(Suggested capture: Anthology Blackboard Help / Learn Ultra Course Content & Student Preview view)*

- **What works well**
  - **Clean layered panels & Student Preview:** Blackboard Ultra's slide-over/layered feel keeps the interface calm, and its **Student Preview** lets instructors verify what learners actually see.
  - **Clear file-type iconography:** Distinct icons and concise metadata (file format + size/duration) help students quickly distinguish lecture videos from readings.
- **What is confusing**
  - **Deep folder nesting:** Instructors frequently nest folders inside learning modules inside folders; students lose track of where they are and have to click multiple levels deep to reach a single reading.
  - **Slow bulk scanning:** Without unified search across module titles *and* material filenames, finding a specific PDF across a 16-week semester requires expanding folders one by one.
  - **Abrupt deletion & unclear upload failures:** Quick-delete actions or network errors during file upload can feel risky if existing materials aren't clearly preserved or if retry requires starting over.
- **What Scholera adopted or improved**
  - **Adopted:** Blackboard's calm visual hierarchy, distinct file-type icons (`FileText` vs. `FileVideo` with `type · size` metadata), and a first-class **Professor / Student Preview** switcher that hides drafts, creation forms, and management controls in Student view.
  - **Improved:** Kept module hierarchy flat (Module → Learning materials, max 1 level deep), added **instant search across both module titles and nested material filenames** plus status filtering (`All` / `Published` / `Drafts`), added a **confirmation dialog with impact disclaimer** (`ConfirmDeleteModal`) for every delete action (modules, materials, announcements), and added explicit **upload validation + failure recovery with 1-click Retry**.

---

## 3. Summary Comparison Matrix

| Area | Canvas | Moodle | Blackboard Ultra | Scholera Improvement |
| :--- | :--- | :--- | :--- | :--- |
| **Navigation** | Global rail + long 12-item course menu | Left course index + topic tree | Base menu + nested folder drill-downs | Single streamlined sidebar (`Overview`, `Modules`, `Announcements`) + consistent `AppShell` |
| **15+ Modules / 100+ Files** | Collapsible modules, linear scroll | Dense edit controls when editing | Deep folder nesting slows retrieval | Collapsible cards + **Expand/Collapse all** + cross-material search + flat 1-level nesting |
| **File Inspection** | Often leaves list or downloads file | Opens separate resource page | Layered viewer, deep clicks | In-place **Resource Preview Modal** (slides, PDF/doc sheet, video player, download) |
| **Announcements** | Simple list, limited status lifecycle | Heavy forum-thread UX | Activity stream mixed with course items | Dedicated `/announcements` feed with `Published` / `Draft` / `Scheduled`, **Pin/Unpin**, and student unread badges |
| **Safety & Errors** | Compact 3-dot menus | Multi-click or abrupt delete | Nested confirmations vary | Consistent `alertdialog` confirmation with item & material count disclaimer + upload **Retry** banner |
| **Instructor / Student Parity** | "Student View" exits current context | Role switch resets page context | Dedicated Student Preview | Persistent topbar **Professor / Student Preview** toggle synced across `/`, `/modules`, and `/announcements` |

---

## 4. Key Design Rationale Highlights

1. **Designed for Semester Scale, Not Just a 5-Module Demo:**  
   By testing with a **16-module, 108-material, 200-student** dataset (`Large Course (16 · 108)`) alongside `Starter (5 · 7)` and `Empty Course (0)` presets (visible in Professor mode only), every interaction—expanding, searching, previewing, and deleting—was validated under realistic cognitive and scroll load.
2. **Error Prevention Over Error Recovery:**  
   Accidental touches on delete buttons (for a module containing multiple materials, an individual resource, or an announcement) trigger a clear confirmation modal stating exactly what will be removed before committing the action.
3. **Calm, Academic Visual System:**  
   Avoided decorative clutter, AI-style sparkles, and false clickable affordances (such as non-interactive card arrows) in favor of clean typography, tabular numbers for metrics, high-contrast status pills, and direct navigation links.
