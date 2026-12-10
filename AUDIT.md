# Comprehensive UI/UX Audit: College Management System (NIT CSE Portal)
**Date:** November 2026  
**Auditor:** Senior Product Designer & Front-End Engineer  
**Objective:** Identify and eliminate all "AI slop" tells, superficial decoration, and design inconsistencies across the entire college management platform, restoring the feel of high-craft, information-dense, institutional-grade software (referencing Stripe Dashboard, Linear, and GitHub).

---

## Executive Summary & Ranked Visual Impact

The codebase contains a functional, feature-complete Academic & Department Management System for the National Institute of Technology (NIT). However, the interface currently exhibits classic hallmarks of generative-AI design: gratuitous 130px blurred color blobs, glowing drop-shadows, multicolored gradient text, inconsistent border radii (ranging from 12px up to 32px), emojis embedded in notices and headings, marketing copy ("The Modern Workforce Platform"), duplicated ad-hoc modal dialogs, and low-density "card soup" dashboards that waste screen real estate.

### Ranked by Visual Impact
1. **Critical (Immediate AI Tells):** Blurred gradient backdrop blobs, glow shadows (`glow-blue`, `glow-purple`), dot-grid background, and gradient text in `PortalSelector.tsx` and `globals.css`.
2. **Critical (Monotonous Card Layouts):** Every dashboard and module employs the identical 4-box card layout with pastel colored icon circles and oversized numerals, regardless of data density or context.
3. **High (Emoji in Chrome & System UI):** Emojis used in official circular notices (`📢`, `🎓`, `📋`, `🏦`, `🔧`), status badges (`✓`, `⚠️`), and button labels.
4. **High (Inconsistent Component Geometry & Styling):** Mismatched button shapes (full pill `rounded-full` vs `rounded-xl` vs `rounded-2xl`), disparate input styles, multiple conflicting primary brand colors (`#005f73` teal vs indigo `hsl(199, 89%, 48%)` vs slate-900).
5. **High (Table Craft & Usability):** Tables lack sticky headers, column sorting, pagination, proper number alignment (numerical tabular alignment for fees, marks, attendance %), and bulk actions.
6. **Medium (Generic & Fluffy Copy):** SaaS marketing slogans ("The Modern Workforce Platform", "Unified Academic Records") instead of institutional clarity ("National Institute of Technology — Department of Computer Science & Engineering").
7. **Medium (Accessibility & Contrast):** Sub-4.5:1 contrast on muted uppercase labels (`text-[10px] text-slate-400`), missing keyboard focus rings (`outline-none` without `focus-visible`), and sub-44px touch targets on mobile.
8. **Medium (Duplicated Dialogs & Missing States):** 12+ separate hardcoded modal implementations; absence of uniform loading skeletons and contextual empty states.

---

## Detailed Audit by Category

### 1. Default / Generic Palette & Chrome Gradients
* **Issue:** Random mixture of indigo, cyan, fuchsia, rose, amber, and teal accents with decorative gradients on headers and chrome.
* **Affected Files:**
  - `src/app/globals.css` (lines 78–138): Definitions for `.glow-blue`, `.glow-purple`, `.glow-rose`, `.glow-emerald`, `.glow-amber`, `.card-spotlight-amber`, `.card-spotlight-blue`, `.card-spotlight-green`, `.card-spotlight-purple`.
  - `src/components/portal/PortalSelector.tsx` (lines 122–160, 204): Multi-tint pastel card gradients (`from-blue-50 to-indigo-50`, `from-purple-50 to-fuchsia-50`, `from-rose-50 to-pink-50`), gradient text (`from-slate-950 via-indigo-950 to-slate-800 bg-clip-text text-transparent`).
  - `src/components/layout/Sidebar.tsx` (line 248) & `src/components/layout/Topbar.tsx` (lines 641, 993): Inconsistent gradient badges `bg-gradient-to-tr from-[#005f73] to-[#0a9396]`.
  - `src/app/students/page.tsx` (lines 160, 509): Banner gradients `from-blue-900 via-indigo-900 to-slate-900`.
  - `src/app/faculty/page.tsx` (line 390): Banner gradients `from-slate-900 to-indigo-950`.
  - `src/app/salary/page.tsx` (line 377) & `src/app/fees/page.tsx` (line 504): Icon gradient squares.

### 2. Glassmorphism, Blurred Blobs & Decorative Backgrounds
* **Issue:** Atmospheric neon blobs and translucent frosted-glass surfaces that add visual noise without serving academic utility.
* **Affected Files:**
  - `src/app/globals.css` (lines 78–95, 140–165): `.glass-surface`, `.glass-surface-subtle`, `.bg-dot-grid`, `@keyframes floatSlow`, `@keyframes pulseSubtle`.
  - `src/components/portal/PortalSelector.tsx` (lines 166–170, 220):
    - `w-[620px] h-[620px] bg-gradient-to-tr from-cyan-400/20 via-indigo-400/15 to-purple-400/10 rounded-full blur-[130px]`
    - `w-[500px] h-[500px] bg-gradient-to-br from-amber-300/25 via-orange-300/15 to-transparent rounded-full blur-[120px]`
    - `w-[450px] h-[450px] bg-gradient-to-tl from-emerald-200/15 via-teal-100/10 to-transparent rounded-full blur-[100px]`
    - Animated ping dot `<span className="animate-ping ... bg-amber-400" />`.
    - Glass surface cards `<div className="glass-surface rounded-2xl ...">`.

### 3. Typography & Lack of Hierarchy
* **Issue:** Single font family (`Plus Jakarta Sans`) applied uniformly with extreme weights (`font-black` 900) on headings, numbers, and badges alike. Numbers lack `tabular-nums`, resulting in misaligned table columns.
* **Affected Files:**
  - `src/app/layout.tsx` (lines 13–18, 74): `Plus_Jakarta_Sans` applied universally to body.
  - `src/app/globals.css` (lines 48–55): Global font-family rules with non-standard letter spacing (`tracking-[-0.015em]`, `tracking-[-0.025em]`).
  - Across all tabular screens (`attendance/page.tsx`, `fees/page.tsx`, `salary/page.tsx`, `results/page.tsx`, `exams/page.tsx`, `timetable/page.tsx`): Currency amounts (₹), marks, attendance rates (%), and USNs are rendered in proportional sans fonts without font-variant-numeric: tabular-nums.

### 4. Monotonous Card Layouts ("Card Soup")
* **Issue:** Repeating identical 4-column cards with oversized rounded corners, faint pastel backgrounds, and large numbers, obscuring vital operational tasks.
* **Affected Files:**
  - `src/components/dashboards/AdminDashboard.tsx` (lines 85–118)
  - `src/components/dashboards/FacultyDashboard.tsx` (lines 125–155)
  - `src/components/dashboards/HODDashboard.tsx` (lines 110–140)
  - `src/components/dashboards/StudentDashboard.tsx` (lines 115–150)
  - `src/components/dashboards/ITDashboard.tsx` (lines 120–160)
  - Module pages: `workload/page.tsx`, `placements/page.tsx`, `leaves/page.tsx`, `results/page.tsx`.

### 5. Emoji Used as Icons or in Headings
* **Issue:** Informal emojis inside system messages, notices, and UI controls diminish institutional authority.
* **Affected Files:**
  - `src/components/portal/PortalSelector.tsx` (lines 27–32): Emojis in system announcements (`📢`, `🎓`, `📋`, `🏦`, `🔧`, `📌`).
  - `src/components/messages/ConversationList.tsx` (line 286): `📢 ${conv.lastMessage.content}`.
  - `src/components/messages/MessageInput.tsx` (line 133): `<span>📢</span>`.
  - `src/components/messages/MessagingLayout.tsx` (line 134): `📢 Announcement Channel`.
  - `src/app/students/page.tsx` (lines 144, 231, 536): `📄 Official T&P Batch-1 Sheet`, `🖨️ Print Batch Record`, `★ Soft skill Training`.
  - `src/app/fees/page.tsx` (lines 472, 563): `🔒 Secured by 256-bit SSL encryption`, `✓ VERIFIED & CREDITED`.
  - `src/app/salary/page.tsx` (line 512): `✓ DIGITALLY AUTHENTICATED`.
  - `src/app/leaves/page.tsx` (line 211): `✓ {leave.approverRemarks}`.
  - `src/components/dashboards/StudentDashboard.tsx` (line 312): `⚠️ At Risk`, `✓ On Track`.
  - `src/components/dashboards/ITDashboard.tsx` (line 494): `✓ Resolved`, `⚠ Open`.

### 6. Generic Copy & Marketing Fluff
* **Issue:** Vague SaaS marketing tropes instead of crisp administrative language.
* **Affected Files:**
  - `src/components/portal/PortalSelector.tsx` (lines 202–212): "The Modern Workforce Platform", "Unified Academic Records", "Smart Timetable Engine", "Real-Time Analytics".
  - `src/components/portal/PortalSelector.tsx` (lines 107): "Starting portal instantly without authentication...".
  - `src/components/dashboards/*.tsx`: Repetitive greeting helper `getGreeting()` ("Good Morning, Administrator").

### 7. Inconsistent Spacing, Radii, and Button Styles
* **Issue:** Coexistence of conflicting border radius styles (`rounded-full`, `rounded-[32px]`, `rounded-[26px]`, `rounded-2xl`, `rounded-xl`, `rounded-lg`) and disparate button styles across sibling pages.
* **Affected Files:**
  - Action buttons in `admissions/page.tsx`, `audit-logs/page.tsx`, `documents/page.tsx`, `results/page.tsx`, `workload/page.tsx`: Full pills (`rounded-full bg-[#005f73]`).
  - Action buttons in `attendance/page.tsx`, `leaves/page.tsx`, `notes/page.tsx`, `events/page.tsx`, `assignments/page.tsx`, `notices/page.tsx`: Squared-off control (`rounded-xl bg-slate-900`).
  - Filter pills in `admissions/page.tsx` vs `leaves/page.tsx` vs `salary/page.tsx` vs `students/page.tsx`: Varying padding, active state indicators, and font weights.

### 8. Table Usability & Data Density
* **Issue:** Crucial institutional data tables lack sticky column headers, sorting, pagination, and right-aligned numeric data.
* **Affected Files:**
  - `src/app/attendance/page.tsx`: Lacks bulk status toggling shortcuts and pagination for large student batches.
  - `src/app/fees/page.tsx`: Currency amounts not right-aligned; lacks column sorting by due date or pending amount.
  - `src/app/salary/page.tsx`: Payslip ledger lacks pagination, sticky header, and sorting.
  - `src/app/students/page.tsx` & `src/app/faculty/page.tsx`: Incomplete table headers and lack of sorting on key columns (USN, CGPA, Attendance %).
  - `src/app/audit-logs/page.tsx` & `src/app/documents/page.tsx`: Static list without pagination or column sorting.

### 9. Missing Empty, Loading, and Validation States
* **Issue:** When searches yield zero records or when switching tabs, pages either render blank space or basic unstyled text.
* **Affected Files:**
  - `src/app/admissions/page.tsx`, `src/app/faculty/page.tsx`, `src/app/students/page.tsx`, `src/app/documents/page.tsx`, `src/app/audit-logs/page.tsx`, `src/app/leaves/page.tsx`.
  - Lack of skeleton placeholders during tab transitions.
  - Modals perform silent returns on invalid submit rather than displaying inline field errors.

### 10. Accessibility (a11y) & Contrast Gaps
* **Issue:** Subtle gray uppercase labels fail WCAG AA 4.5:1 contrast requirements. Keyboard focus rings suppressed by `outline-none`.
* **Affected Files:**
  - All cards with `text-[10px] text-slate-400 font-extrabold uppercase`.
  - Form search bars with `outline-none focus:ring-2 focus:ring-[#005f73]/20` (insufficient visible contrast for keyboard users).
  - Icon-only buttons lacking `aria-label` or screen-reader titles.

### 11. Code Duplication & Component Architecture
* **Issue:** Modals for adding students, faculty, leaves, notes, assignments, notices, and events are individually coded with redundant overlay and container logic instead of using a shared, accessible dialog primitive.
* **Affected Files:**
  - `src/app/students/page.tsx`
  - `src/app/faculty/page.tsx`
  - `src/app/leaves/page.tsx`
  - `src/app/notes/page.tsx`
  - `src/app/assignments/page.tsx`
  - `src/app/events/page.tsx`
  - `src/app/notices/page.tsx`
  - `src/app/projects/page.tsx`
  - `src/app/subjects/page.tsx`
  - `src/app/timetable/page.tsx`

---

## Action Plan (Phases 2 through 6)
No behavioral or route changes are required. The overhaul preserves every existing role, route, context state, and data interaction while systematically replacing the styling layer with a disciplined, high-density design system.
