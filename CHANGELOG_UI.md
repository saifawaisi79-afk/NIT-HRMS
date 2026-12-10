# CHANGELOG_UI — NIT Portal (CSE Nexus) Visual Refinement

**Branch:** `ui/premium-refresh` (from baseline `4eb58e6`)  
**Constraint:** **Restyle Only** — Zero modifications to business logic, state management, Prisma models, API routes (`src/app/api/**`), RBAC/middleware (`src/middleware.ts`), context hooks (`src/context/**`), validation schemas (`src/lib/validation.ts`), business constants (`src/lib/constants.ts`), route paths, form field names, or page/section hierarchy.

---

## 1. Visual Fixes & Upgrades by Area

### Global Design Tokens & Typography (`tokens.css`, `tailwind.config.ts`, `globals.css`, `src/lib/tokens.ts`)
- Fixed silent Tailwind utility failures by adding `brand.DEFAULT` (`var(--brand-600)`) and `brand.cta` / `brand.cta-hover` / `brand.cta-active` tokens.
- Standardized 3-tier border radius scale (`6px` controls, `10px` containers, `14px` modals) and flat hairline elevation (`--shadow-card: none`, shadows restricted to popovers/modals).
- Unified dual gray palettes (`slate-*` and `neutral-*`) onto the single cool `neutral-*` token scale with layered `.dark` surfaces (`#0B0F17` canvas, `#111827` surface, `#151E2E` subtle surface, `#222D3D` hairline border).
- Restored WCAG AA (`5.47:1`) white-on-teal contrast for primary CTAs in `.dark` mode (`--brand-cta: #0F766E`), while brightening dark-mode link/active nav text (`--brand-700: #2DD4BF`).
- Added typographic hierarchy utility classes (`.page-title`, `.section-title`, `.card-title`, `.overline-label`, `.stat-value`), tabular numeral enforcement on metrics/table cells, `.skeleton-shimmer`, `@media print`, and `prefers-reduced-motion` support.
- Consolidated canonical status-to-variant mapping in `getStatusVariant()`.

### App Shell, Navigation & Workspace Switcher
- **Created `Avatar` (`src/components/ui/Avatar.tsx`):** Detects missing/broken external URLs (`onError` + cached `naturalWidth === 0`) and renders clean initials fallbacks with `control`/`container`/`circle` shapes and `neutral`/`brand` tones.
- **Restyled Shell Components:** `Sidebar.tsx`, `Topbar.tsx`, `MainLayoutContent.tsx`, `Breadcrumbs.tsx`, `PortalSelector.tsx`, `GlobalSearchModal.tsx`, and `ToastContainer.tsx` — removed hard-coded hex values (`#16A34A`, `#FEF2F2`, `#FFFFFF`, etc.), removed `text-amber-500` in theme toggle, eliminated `slate-*` in `Breadcrumbs`, and expanded mobile interactive touch targets (`h-10` topbar actions, `min-h-[42px]` mobile sidebar links).
- **`PortalSelector.tsx` (Restored Starting Page):** Restored the two-column split portal launcher layout (`The Modern Workforce Platform` hero + 2×2 stat grid, elevated right `Select Portal` launcher card with `border-t-[3px] border-t-brand-600`, notice ticker, Platform Highlights, and architectural dot grid `.bg-dot-subtle`) while strictly adhering to the Deep Teal-Ink palette, `Plus Jakarta Sans` / `JetBrains Mono` typography, and Lucide icons.
- **Executive Visual Elevation:** Added layered `--shadow-card` depth, surface-vs-canvas contrast (`#F3F5F8` page vs `#FFFFFF` surface; `#090D14` vs `#101622` dark), `border-t-[3px] border-t-brand-600` top accents across all 5 role dashboards and the Fees ledger, KPI corner context icons, and crisp active sidebar rail separation (`bg-surface` + `border-l-[3px] border-l-brand-600`).
- **Hex-Alpha Contrast Fixes:** Fixed Tailwind opacity modifiers on hex CSS variables (`bg-surface/95`, `bg-brand-50/70`, `bg-neutral-900/40`) across `Topbar.tsx`, `PortalSelector.tsx`, `StudentDashboard.tsx`, `Sidebar.tsx`, and `GlobalSearchModal.tsx` so the sticky topbar, active timetable highlight (`Now`), and modal backdrops render solidly in light and dark modes.

### Shared UI Primitives (`src/components/ui/`)
- **`ErrorState.tsx`:** Fixed broken `border-danger-200` / `bg-danger-50` / `text-danger-*` utilities to valid `border-danger-border`, `bg-danger-bg`, `text-danger` tokens.
- **`Button.tsx` & `Badge.tsx`:** Standardized crisp border contrast, `whitespace-nowrap tabular-nums`, and CSS-variable semantic tokens so badges & buttons look identical across dashboards, tables, and dark mode.
- **`Input.tsx`:** Added accessible `Switch` primitive and normalized `36px–40px` heights, `6px` control radius, and `brand-500/20` focus rings.
- **`Modal.tsx` & `ConfirmDialog.tsx`:** Applied `14px` modal radius (`rounded-[14px]`), subtle backdrop blur (`backdrop-blur-[2px]`), and dark-safe headers/footers.
- **`SkeletonLoader.tsx`, `EmptyState.tsx`, `Pagination.tsx`, `Table.tsx`:** Replaced pulse animations with `.skeleton-shimmer`, tokenized surfaces, unified `44px` table rows, and sticky headers.

### Role Dashboards (`src/components/dashboards/`)
- Restyled `StudentDashboard.tsx`, `FacultyDashboard.tsx`, `HODDashboard.tsx`, `AdminDashboard.tsx`, and `ITDashboard.tsx`: removed hard-coded light hex backgrounds (`#FEF2F2`, `#FFFBEB`, `#F0FDF4`, `#FFFFFF`), integrated `<Avatar>` on student/faculty cards, unified progress bars to semantic CSS tokens, and preserved all role metrics and actions.

### People, Finance & HR Pages (`students`, `faculty`, `salary`, `fees`, `admissions`, `workload`, `mentoring`)
- **Critical Fix (`students/page.tsx`):** Fixed the invisible white-on-white Official T&P Batch-1 banner text (`screenshots/before/08-students-desktop.png`), prevented `Sec All` two-line chip wrapping, replaced broken student `<img>` URLs with `<Avatar>`, and tokenized all 6 summary KPIs.
- **Wrapping Fixes (`admissions/page.tsx`):** Prevented two-line wrapping on `Under Review` badges, `Confirm Seat` buttons, and phone numbers.
- **Financial Documents (`salary/page.tsx`, `fees/page.tsx`):** Unified print-ready institutional payslip/receipt styling, tabular alignment, neutral-first KPIs with semantic sublabels, and responsive font scaling on long currency strings (`₹1,50,00,000`) so `390px` mobile cards never clip or overflow.

### Academics & Operations (`attendance`, `leaves`, `exams`, `results`, `subjects`, `assignments`, `notes`, `timetable`)
- **Timetable Matrix (`timetable/page.tsx`):** Replaced heavy double black outlines, rainbow pastel subject slots (`indigo`/`purple`/`amber`/`rose`/`emerald`), and ASCII arrow fillers (`<----- SEMINAR ----->`) with a calm monochrome + subtle `brand-50` Lab/Project matrix while maintaining VTU Sem 6/8 print structure and Interactive Scheduler.
- **Attendance & Leaves (`attendance/page.tsx`, `leaves/page.tsx`):** Replaced raw checkboxes/buttons and rainbow badges with tokenized `<Badge>`, `6px`/`10px` radii, `<Avatar>`, and single-line `whitespace-nowrap` date ranges.
- **Curriculum, Exams, Assignments & Materials (`exams`, `results`, `subjects`, `assignments`, `notes`):** Fixed broken `text-brand`/`bg-brand` classes, tokenized subject category indicators, and replaced broken `<img>` tags with `<Avatar>`.

### Governance & Communications (`settings`, `messages/*`, `audit-logs`, `documents`, `reports`, `notices`, `events`, `placements`, `projects`, `unauthorized`, `error`)
- **Messaging Suite (`src/components/messages/*` & `src/app/messages/page.tsx`):** Eliminated all remaining `📢` emojis (`ConversationList.tsx`, `MessageInput.tsx`), removed the `bg-gradient-to-tr from-slate-900 to-slate-700 rounded-3xl shadow-lg` empty-state graphic (`MessagingLayout.tsx`), fixed the white-text-on-`bg-brand-50` contrast bug in selected conversation/contact rows, swapped manual `<img>`/initial circles for `<Avatar>`, and aligned modals (`GroupCreateModal`, `NewConversationModal`) to `14px` radius and token colors.
- **Settings (`settings/page.tsx`):** Upgraded notification checkboxes to `<Switch>`, replaced green/gray RBAC dots with accessible `<Check>` / `<Minus>` icons, integrated `<Avatar>`, and fixed tab/form input focus styles.
- **Governance Modules (`audit-logs`, `documents`, `reports`, `notices`, `events`, `placements`, `projects`, `unauthorized`):** Replaced `slate-*` chrome, `emerald-*`, broken `text-brand`, manual pill chips, and `comp.logo` `<img>` tags with `<Badge>`, `<Button>`, `<Avatar>`, and CSS tokens.

---

## 2. Verification Summary

- **Static Type & Production Build:**
  - `npx tsc --noEmit`: exit `0`
  - `npm run build` (`prisma generate && next build`): **37 routes** compiled cleanly, exit `0`
- **Automated Anti-Slop Scan (`audit_scan.js` across 33 UI/page/CSS files):**
  - `0` remaining emojis, `0` gradients, `0` undefined `text-brand` references, `0` `slate-*` classes, `0` rainbow color utilities, `0` off-scale radii/shadows, and `0` broken `<img>` elements in browser (`globals.css` contains only `@media print` `#ffffff` / `#000000`).
- **Automated Suites on Live Build (`http://localhost:3000`):**
  - `node scripts/verify-ui-dom.mjs`: **35 Passed, 0 Failed**
  - `node scripts/e2e-test-suite.mjs`: **201 Passed, 0 Failed**
  - `node scripts/verify-qa-flows.mjs`: **22 Passed, 0 Failed**
- **Browser Multi-Viewport, Interactive Flows & Dark Mode (`phase5_verify.js` + `capture_screenshots.js after`):**
  - Checked **93** viewport/page combinations (`1440×900`, `1024×768`, `390×844`): **0** horizontal overflows, **0** console/page errors, **0** broken images.
  - Exercised interactive browser flows (Portal selection -> HOD Dashboard, Global Search open/filter/`Esc`, Faculty Attendance keyboard fast path, Leaves approval, Students Dossier modal/`Esc`, Fee Ledger export view: **6/6** passed; Dark Mode surface & header CSS check rendered `rgb(9, 13, 20)` / `rgb(16, 22, 34)` accurately with 0 page errors).
  - Captured **44 AFTER screenshots** in `screenshots/after/` (matching `screenshots/before/`) plus dark mode screenshots (`dark-dashboard-student.png`, `dark-messages.png`) and inspected rendered screenshots visually.
- **Scope Diff Audit:** `git diff 4eb58e6..HEAD --stat -- src/app/api src/context src/middleware.ts src/lib/validation.ts src/lib/constants.ts src/lib/auth.ts` returned **0 source edits** (`63` UI/token/style files modified across `src/` including typography in `layout.tsx`).

---

## 3. Commit History (`ui/premium-refresh` -> `main`)

- `366dc24` — `docs(ui): Phase 1 comprehensive UI/UX visual audit and BEFORE screenshots`
- `83dd922` — `style(tokens): Phase 2 centralized design tokens, 3-tier radii, dark mode & status map`
- `31d10f4` — `style(ui): Phase 3 restyled App Shell, Avatar fallback & shared UI primitives`
- `8bc6fc2` — `style(dashboards): Phase 4A tokenize all 5 role dashboards, Avatar fallback & dark-safe semantics`
- `8b0e72d` — `style(hr-finance): Phase 4B restyle Students, Faculty, Payroll, Fees, Admissions, Workload & Mentoring`
- `7468291` — `style(academics): Phase 4C restyle Attendance, Leaves, Exams, Results, Subjects, Assignments, Notes & Timetable`
- `f8f7c0d` — `style(governance-comms): Phase 4D restyle Settings, Messages, Audit Logs, Documents, Reports, Notices, Events, Placements, Projects & Unauthorized`
- `2262e81` — `style(a11y-responsive): Phase 5 refine mobile touch targets and dark mode WCAG AA contrast tokens`
- `365a161` — `docs(ui): Phase 6 responsive Fee KPI polish, AFTER screenshots, DESIGN_SYSTEM.md & CHANGELOG_UI.md`
- `aa63d49` — `style(typography): upgrade to Plus Jakarta Sans & JetBrains Mono via next/font/google`

---

## 4. Suggestions for Later (Deferred — Would Change Layout or Logic)

1. **Standardize All Module Tables onto Shared `<Table>` Primitive:** Pages such as `audit-logs`, `documents`, `reports`, `admissions`, `salary`, `fees`, and `students` maintain inline `<table>` markup to keep exact column sorting/filter state untouched; migrating them to a shared sortable/paginated `<DataTable>` with CSV export and column-visibility toggles would unify behavior cleanly.
2. **Mobile Table-to-Card Transformation:** Currently narrow `<640px` viewports scroll wide tables horizontally (`overflow-x-auto`) with zero page overflow; redesigning dense financial/student registries (`fees`, `salary`, `students`, `admissions`) into responsive stacked key-value cards on `<640px` would improve thumb scanning.
3. **Persistent Dark Theme Preference:** Dark mode toggling currently manipulates `.dark` on `document.documentElement` in-session without persisting across hard reloads; saving theme preference in `localStorage` + an inline `<head>` script would eliminate flash-of-light-theme on reload.
4. **Role-Scoped Search Indexing:** `GlobalSearchModal` filters across faculty, students, courses, notices, projects, and placements uniformly regardless of role; filtering results by active portal permissions would harden RBAC consistency.
5. **Interactive Chart Visualizations:** Adding subtle monochrome/brand SVG charts (`recharts` or sparklines) for attendance trends, fee collection velocity, and CIE score distributions on HOD/Admin dashboards would elevate executive scannability.
6. **Clean ESLint Configuration:** Adding a non-interactive `.eslintrc.json` will allow `npm run lint` to run cleanly in CI without triggering Next.js first-time setup prompts.
