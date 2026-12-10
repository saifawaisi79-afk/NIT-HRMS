# Phase 1 UI Audit — NIT Portal (CSE Nexus)

**Branch:** `ui/premium-refresh`  
**Stack:** Next.js 14.2.15 (App Router), React 18, TypeScript, Tailwind CSS 3.4.13, CSS Custom Properties (`src/styles/tokens.css`), Lucide Icons, `@fontsource/geist-sans` & `@fontsource/geist-mono`  
**Visual Baseline:** 44 BEFORE screenshots captured across 22 routes at `1440×900` (desktop) and `390×844` (mobile) in `screenshots/before/` (`0` console/page errors, `0` horizontal overflows).

---

## Executive Summary

While the core shell (`Topbar`, `Sidebar`, `PortalSelector`) and the 5 role dashboards were partially updated in an earlier pass, a **visual split-brain** remains across the product:
- **Half of the UI** (dashboards/shell) uses the cool `neutral-*` and Deep Teal-Ink `brand-*` token scale.
- **All 24 module pages**, `Breadcrumbs.tsx`, and the `messages/*` suite still use un-tokenized `slate-*`, pure `#FFFFFF` backgrounds (`bg-white`), rainbow Tailwind accents (`emerald/rose/amber/indigo/purple/blue/sky`), broken `text-brand` utilities (undefined in `tailwind.config.ts`), 9 conflicting border-radius values, broken `<img>` student avatars, white-on-white invisible banner text, and remaining emojis.

Because of hard-coded light hex values and `bg-white`/`text-slate-900`, toggling the **Dark Theme** control in `Topbar.tsx` produces severe contrast failures across almost every page.

---

## Findings Grouped by Area

### 1. Global Palette, Dark Mode & Broken Tokens
- **Critical — Undefined `text-brand` class (`16+` files):** `tailwind.config.ts` defines `brand-50` through `brand-950` without `brand.DEFAULT`. Classes such as `text-brand` in `audit-logs/page.tsx:114`, `documents/page.tsx:107`, `salary/page.tsx:94`, `settings/page.tsx:114`, `students/page.tsx:145`, `timetable/page.tsx:142`, `assignments/page.tsx`, `events/page.tsx`, `exams/page.tsx`, `faculty/page.tsx`, `notes/page.tsx`, `placements/page.tsx`, `projects/page.tsx`, `reports/page.tsx`, `subjects/page.tsx`, `workload/page.tsx` fail silently and render plain unstyled black text.
- **Critical — Undefined `danger-*` numeric scale in `ErrorState.tsx`:** `src/components/ui/ErrorState.tsx:39-55` references `border-danger-200`, `bg-danger-50`, `text-danger-900`, and `text-danger-700`, none of which exist in `tailwind.config.ts`.
- **High — Dual Gray Scales (`slate-*` vs `neutral-*`):** Over **1,200+ lines** across all 24 pages (`timetable`, `students`, `salary`, `fees`, `faculty`, `leaves`, `settings`, `attendance`, `assignments`, `events`, `exams`, `notices`, `placements`, `projects`, `reports`, `results`, `subjects`, `workload`, `audit-logs`, `documents`, `admissions`, `mentoring`), `Breadcrumbs.tsx`, and `messages/*` still mix cool-blue `slate-*` with the tokenized warm-free `neutral-*` shell.
- **High — Rainbow Accents & Legacy Utilities:** Unrestrained `emerald`, `rose`, `amber`, `blue`, `indigo`, `purple`, `violet`, and `sky` classes remain in `timetable/page.tsx`, `notes/page.tsx`, `fees/page.tsx`, `salary/page.tsx`, `leaves/page.tsx`, `admissions/page.tsx`, `src/lib/messaging-permissions.ts`, `src/lib/utils.ts`, and `src/lib/data/cse-demo-data.ts`.
- **High — Dark Mode Broken by Hard-Coded Light Colors:** `StudentDashboard.tsx`, `FacultyDashboard.tsx`, `HODDashboard.tsx`, `AdminDashboard.tsx`, `ITDashboard.tsx`, `Badge.tsx`, `ToastContainer.tsx`, `src/lib/tokens.ts`, and all `bg-white` module pages hard-code light hex values (`#FFFFFF`, `#F0FDF4`, `#FFFBEB`, `#FEF2F2`, `#15803D`, `#B45309`, `#B91C1C`) instead of CSS-variable tokens (`bg-surface`, `bg-success-bg`, `text-success`, etc.).

### 2. Typography, Hierarchy & Radii Chaos
- **Critical — Invisible Text Bug (`src/app/students/page.tsx:165-177`):** Confirmed in `screenshots/before/08-students-desktop.png` — the Official T&P Batch-1 banner has white background (`bg-surface`) paired with `text-white` and `text-slate-300`, rendering the heading invisible.
- **High — Unstandardized Headings & Weights:** Dashboards use `text-xl sm:text-2xl font-semibold`, while module pages mix `text-xl font-bold`, `text-lg sm:text-xl font-bold`, and `font-black` (`students/page.tsx`, `timetable/page.tsx`) paired with inconsistent right-side headers and badges.
- **High — 9 Conflicting Radius Values:** Mix of `rounded`, `rounded-md` (6px), `rounded-lg` (8px), `rounded-xl` (12px), `rounded-2xl` (16px), `rounded-3xl` (24px), `rounded-[6px]`, `rounded-[8px]`, `rounded-[12px]`, and `rounded-[16px]`. Should be unified to `6px` controls, `10px` cards/containers, `14px` modals/dialogs.
- **Medium — Decorative Drop Shadows & Gradients:** Legacy `shadow-sm`, `shadow-lg`, `shadow-xl`, `shadow-subtle`, `w-14 h-14 bg-slate-900 rounded-2xl shadow-lg`, and `bg-gradient-to-tr` in `src/components/messages/*` (`MessagingLayout.tsx`, `GroupCreateModal.tsx`, `MessageThread.tsx`, `MessageInput.tsx`) and older module pages (`attendance`, `fees`, `leaves`, `reports`, `students`, `timetable`).

### 3. Navigation & App Shell
- **Sidebar (`src/components/layout/Sidebar.tsx`):** Hard-coded `#16A34A` status indicator (`line 246`), mixed `rounded-[8px]` square photo avatar `<img>` with external URL dependency instead of resilient fallback initials, minor badge/spacing polish needed.
- **Topbar (`src/components/layout/Topbar.tsx`):** Hard-coded `#FEF2F2` hover background (`lines 647, 888`) and `text-amber-500` dark theme icon (`line 867`) instead of token variables.
- **Breadcrumbs (`src/components/ui/Breadcrumbs.tsx`):** Hard-coded `text-slate-*` failing dark mode and mismatched to `neutral-*` page chrome.

### 4. Cards, Avatars & Emojis
- **Critical — Broken `<img>` Avatars (`08-students`, `10-attendance`, `16-exams`):** Confirmed in screenshots — student avatar image URLs fail to load cleanly, rendering broken image icons with clipped alt text (`Nikh`, `Anit`, `Tanm`). Affected pages mix `rounded-full` (`settings`), `rounded-[6px]` (`HODDashboard`), and `rounded-[8px]` (`Sidebar`) without a shared `<Avatar>` initials fallback primitive.
- **Medium — Emojis Remaining in UI (`src/components/messages/`):** Megaphone emoji `📢` remains in `ConversationList.tsx:286` and `MessageInput.tsx:133`.
- **Medium — Stat Box Inconsistency:** Dashboards use 4 tokenized metric boxes (`text-[28px]`), while module pages (`students`, `faculty`, `fees`, `salary`, `leaves`, `exams`, `results`) use ad-hoc `p-3`/`p-3.5` white slate cards with `text-lg font-bold` or `text-xl font-bold` and rainbow tinted boxes (`bg-rose-50/60`).

### 5. Tables, Data Density & Alignment
- **High — Wrapping & Truncation Bugs:**
  - `admissions/page.tsx` (`14-admissions-desktop.png`): `Under Review` status badge and `Confirm Seat` action button wrap onto two vertical lines; phone numbers wrap mid-number.
  - `leaves/page.tsx` (`11-leaves-desktop.png`): ISO date ranges (`2026-09-08 to 2026-09-12`) wrap unevenly mid-date.
  - `students/page.tsx` (`08-students-desktop.png`): `Sec All`, `Sec A`, `Sec B`, `Sec C` segmented buttons wrap onto two lines per pill (`Sec` / `All`).
- **Medium — Manual Status Pills & Ad-hoc Tables:** `audit-logs/page.tsx`, `documents/page.tsx`, `faculty/page.tsx`, `admissions/page.tsx`, `assignments/page.tsx`, and `projects/page.tsx` render manual `<span>` status chips and custom `<table>` chrome (`bg-slate-50 text-[10px]`) rather than unified `Badge` and tokenized `Table` styling (`44px` rows, sticky header, `tabular-nums`, crisp dividers).

### 6. Forms, Inputs & Native Controls
- **High — Unstyled Native Inputs & Checkboxes:** Search fields and modal inputs in `audit-logs`, `documents`, `students`, `faculty`, `leaves`, `salary`, `fees`, and `settings` bypass the `Input`/`Select` primitive, using `bg-slate-50`, inconsistent heights, `outline-none focus:border-slate-500` (no accessible ring), and raw browser checkboxes in `settings/page.tsx:198-233`.
- **Medium — Inconsistent Segmented Filter Bars:** Segmented tab bars vary wildly between `bg-slate-100 rounded-md`, detached `bg-slate-100 text-slate-700` pills (`audit-logs`, `documents`), and `bg-neutral-100 rounded-[8px]` (`ITDashboard`).

### 7. Charts, Progress Bars, Timetable & Financial Docs
- **Progress Bars:** Progress trackers in `StudentDashboard.tsx` and `ITDashboard.tsx` hard-code `#DC2626`, `#D97706`, `#16A34A` or uneven spacing; no charting library (`recharts`) renders active SVG charts currently, so progress bars and metric strips represent our data visualizations.
- **Timetable Matrix (`src/app/timetable/page.tsx`):** Heavy black `border-2 border-slate-900` outer border mixed with multi-hue pastel slot blocks (`bg-indigo-50`, `bg-purple-50`, `bg-amber-50`, `bg-rose-50`, `bg-emerald-50`) and ASCII arrow fillers (`<----- SEMINAR ----->`). Needs calm institutional monochrome/brand-tinted differentiation that preserves print fidelity.
- **Payslip & Receipt Documents (`salary/page.tsx`, `fees/page.tsx`):** Earnings/Deductions boxes use `slate-100` headers, ad-hoc `pt-7` alignment hacks, and `emerald-50` banners instead of crisp institutional document framing and `tabular-nums` alignment.

### 8. Modals, States & Messaging
- **Modals:** Shared `Modal.tsx` and `ConfirmDialog.tsx` exist cleanly, but `GroupCreateModal.tsx`, `NewConversationModal.tsx`, and inline modals in older pages still use `rounded-2xl` / `rounded-xl` / `shadow-xl` / `slate-*`.
- **Error / Empty / Loading States:** `ErrorState.tsx` has broken color classes (`danger-200`), `SkeletonLoader.tsx` uses flat opacity `animate-pulse` rather than subtle shimmer.
- **Messaging Workspace (`src/components/messages/*`):** Entire sub-module looks visually unrelated to the rest of the portal (`rounded-2xl`, `rounded-3xl`, `shadow-lg`, dark floating icon square, emojis).

---

## Phased Action Plan (Restyle Only)

1. **Phase 2 — Design System & Tokens:** Standardize `6px / 10px / 14px` radii, layered neutral scale + Deep Teal-Ink brand + desaturated semantic CSS vars (light & dark), typography hierarchy, shimmer keyframe, and `brand.DEFAULT` / semantic aliases in Tailwind & `tokens.ts`.
2. **Phase 3 — Global & Primitives:** Add `<Avatar>` initials-fallback primitive; polish `Button`, `Badge` (+ unified status mapper), `Input`/`Select`/`Switch`, `Table`, `Modal`, `ConfirmDialog`, `Breadcrumbs`, `EmptyState`, `ErrorState`, `SkeletonLoader`, `Pagination`, `Sidebar`, `Topbar`, `ToastContainer`, `GlobalSearchModal`, and `PortalSelector`.
3. **Phase 4 — Page-by-Page Polish:** Tokenize and elevate all 5 dashboards + all 24 routes + messaging components in clean batches without altering routes, logic, props, test hooks, or section order.
4. **Phase 5 — Responsive & A11y Pass:** Verify 1440px / 1024px / 390px viewports, mobile touch targets (`>=40px`), contrast in light & dark mode, and keyboard focus rings across every screen.
5. **Phase 6 — Verification & Deliverables:** Re-run `tsc`, production `build`, E2E + DOM + QA flow suites, capture `screenshots/after/` side-by-side comparison, diff review vs baseline, and produce `DESIGN_SYSTEM.md`, `CHANGELOG_UI.md`, and `"Suggestions for later"`.
