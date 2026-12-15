# Redesign Changelog (`CHANGELOG.md`)

Complete end-to-end redesign of **CSE Nexus** (NIT HRMS / Student Portal) while preserving all Next.js App Router routes, middleware RBAC, Prisma MongoDB integration, and business rules.

---

## Phase 1: Design System Foundation & Visual Showcase
- Centralized tokens in [`src/styles/tokens.css`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/styles/tokens.css), [`tailwind.config.ts`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/tailwind.config.ts), and [`src/lib/tokens.ts`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/lib/tokens.ts) with full Light (`#F5F3EE`) & Dark (`#09100F`) support and projection math (`computeAttendanceProjection`, `formatINR`, `formatReadableDate`).
- Added self-hosted `@fontsource/newsreader` paired with `Geist Sans` and `Geist Mono` in [`src/app/layout.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/layout.tsx), plus SVG favicon [`src/app/icon.svg`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/icon.svg).
- Built shared primitives: `Motion` (`StaggerGroup`, `StaggerItem`, `CountUpNumber`), `StatusDot`, `InlineCallout`, `PageHeader`, `StatCard`, `Tabs`, `DataTable`, `Drawer`, `Tooltip`, `Timeline`, `FormField`, `ShortcutHelpModal`.
- Built interactive academic charts (`AttendanceRadial`, `AttendanceCalculator`, `AttendanceHeatmap`, `CgpaSparkline`, `TimetableGrid`) and print-quality documents (`StudentIdCardModal`, `AttendanceSheetModal`).
- Created live interactive `/design` component showcase ([`src/app/design/page.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/design/page.tsx)).

## Phase 2: AppShell, Command Palette & Entry Screens
- Consolidated primary navigation into the collapsible left [`Sidebar`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/layout/Sidebar.tsx) with role-accurate module grouping and mobile bottom bar (`>= 44px` tap targets), and removed the duplicate mega-menu from [`Topbar`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/layout/Topbar.tsx).
- Upgraded global search (`GlobalSearchModal.tsx`) into a full `⌘K / Ctrl+K` Command Palette with RBAC-aware page navigation, deep subject links, person search, notices, and quick actions.
- Added `g + <key>` keyboard chord navigation and `?` shortcuts overlay in [`MainLayoutContent.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/layout/MainLayoutContent.tsx) (guarded cleanly against colliding with `/attendance` roster hotkeys).
- Redesigned [`PortalSelector.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/portal/PortalSelector.tsx), `/unauthorized`, and `error.tsx`.

## Phase 3: Asymmetric Role Dashboards
- **Student Dashboard**: Asymmetric bento layout featuring personal editorial hero + live "Right Now" lecture card, print ID Card & Attendance Sheet modals, actionable `InlineCallout`, `AttendanceRadial` + interactive `AttendanceCalculator`, vertical `Timeline`, `CgpaSparkline`, payable fee summary, and agenda feed.
- **Faculty Dashboard**: Editorial greeting hero, assigned lectures roster, mentoring shortage queue, monthly salary card, and evaluation queues.
- **HOD Dashboard**: Executive console hero, Recharts cohort attendance bar chart against 75% cutoff line, AICTE 16h workload progress list, inline leave sanctions queue, designation-filtered Faculty `DataTable`, and academic intervention monitor.
- **Admin Dashboard**: Registrar command hero, fee collection ratio bar, intake merit pipeline, filterable fee ledger `DataTable`, and immutable audit trail.
- **IT Console Dashboard**: Cluster health `StatusDot` telemetry, resource meters, interactive Runbook `Drawer`, and Services/Deployments `Tabs` + `DataTable`.

## Phase 4: Academic Modules & New Dynamic Course Detail Route
- Added [`src/app/subjects/[code]/page.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/subjects/%5Bcode%5D/page.tsx) for per-course syllabus modules, faculty office contact, attendance simulator, handouts, and assignments.
- Upgraded `/subjects` (grid/table toggle + syllabus preview `Drawer`), `/attendance` (Student self-service `AttendanceRadial`, interactive `AttendanceCalculator` & `AttendanceHeatmap` vs Faculty/HOD fast keyboard `P/A/L/O` roster), `/timetable` (`TimetableGrid` + NIT Official Master Matrix print view), `/assignments` (Kanban/Grouped `Due Soon / Submitted / Graded` + submission/grading `Drawer`), `/notes` (format tabs + resource preview `Drawer`), `/exams` (Schedule + Printable Official Hall Ticket + Faculty CIE evaluation grid), and `/results` (`CgpaSparkline` + semester grade `DataTable`).

## Phase 5: Finance, Operations, Campus & Settings
- Upgraded `/fees` (Student payable hero, dynamic overdue count, itemized breakdown, payment modal, printable receipt; Admin/HOD `DataTable` + CSV export), `/leaves` (date-validated apply modal, inline approval with Undo, `ConfirmDialog` rejection), `/students` (`DataTable`, Dossier `Drawer` with ID Card & Attendance Sheet modals, preserved T&P Batch-1 print sheet), `/faculty`, `/salary` (7th CPC earnings/deductions + printable payslip), `/workload`, `/mentoring`, `/projects`, `/placements`, `/notices`, `/events`, `/documents`, `/reports`, `/admissions`, `/audit-logs`, `/messages`, and `/settings` (Profile + Light/Dark switcher + Shortcuts reference + RBAC matrix).

## Verification & Deliberately Unchanged Scope
- Verified via `npx tsc --noEmit`, `prisma generate && next build`, `scripts/verify-ui-dom.mjs` (35/35), `scripts/verify-qa-flows.mjs`, `scripts/e2e-test-suite.mjs` (201/201), and Playwright multi-viewport Light/Dark suite (`1440px`, `1024px`, `390px`) in `screenshots/redesign-after/`.
- Backend API routes, Prisma schema, MongoDB queries, and middleware RBAC policies were preserved untouched.
- Note: `.eslintrc.json` is not configured in the repository so `npm run lint` (`next lint`) invokes ESLint interactive setup; all static checks ran through `npx tsc --noEmit` and Next.js production type-checking.
