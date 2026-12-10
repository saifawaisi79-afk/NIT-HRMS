# DESIGN NOTES: CSE Nexus Visual Refinement Pass

**Institution**: Navodaya Institute of Technology (NIT) Raichur — Department of Computer Science & Engineering  
**Application**: CSE Nexus Academic & HRMS Management System  
**Framework**: Next.js 14 (App Router) + React 18 + Tailwind CSS + Lucide React + @fontsource (Geist)  
**Reference Feel**: Linear, Stripe Dashboard, GitHub  

---

## 1. Final Design Tokens (Single Source of Truth)

All tokens are centralized in:
- `src/styles/tokens.css` (CSS variables for Light & Dark mode)
- `src/lib/tokens.ts` (Strongly-typed TypeScript tokens and institutional thresholds)
- `tailwind.config.ts` (Theme extension referencing CSS variables)
- `src/app/globals.css` (Base layer, tabular-nums, custom focus ring)

### 1.1 Color Palette
- **Brand (Primary — Deep Teal-Ink)**:
  - `--brand-50`: `#F0FDFA` (Active navigation background, badge tints)
  - `--brand-100`: `#CCFBF1` (Hover highlights)
  - `--brand-200`: `#99F6E4` (Active border indicators)
  - `--brand-500`: `#14B8A6` (Supporting brand accents)
  - `--brand-600`: `#0F766E` (Authoritative Primary Action Fill, Wordmark icon, Solid focus ring)
  - `--brand-700`: `#115E59` (Active sidebar text, primary button hover)
  - `--brand-800`: `#134E4A` (Button active state)
  - `--brand-900`: `#042F2E` (Deep contrast text)
  - `--brand-950`: `#021C1C`

- **Neutrals (Cool, Crisp, Warm-Free Grays)**:
  - Page Background (`--bg-page` / `--neutral-50`): `#F7F8FA`
  - Card & Container Surface (`--surface`): `#FFFFFF`
  - Subtle Fill & Hover (`--neutral-100`): `#F1F3F5`
  - Standard 1px Borders (`--neutral-200`): `#E5E7EB`
  - Strong Form Borders (`--neutral-300`): `#D1D5DB`
  - Muted Text / Placeholders (`--neutral-400`): `#9CA3AF`
  - Secondary Text & Icons (`--neutral-500`): `#5B6472`
  - Dark Headings (`--neutral-800`): `#111827`
  - Primary Text & Titles (`--neutral-900`): `#0B1220`

- **Semantic Colors (All pairs pass WCAG AA >= 4.5:1 contrast)**:
  - **Success**: Text `#15803D` | Background `#F0FDF4` | Border `#BBF7D0` | Bar `#16A34A`  
    *(Used for healthy attendance >= 85%, cleared fee dues, approved leaves, present status)*
  - **Warning**: Text `#B45309` | Background `#FFFBEB` | Border `#FDE68A` | Bar `#D97706`  
    *(Used for watch attendance 75–85%, pending approvals, due dates)*
  - **Danger**: Text `#B91C1C` | Background `#FEF2F2` | Border `#FECACA` | Bar `#DC2626`  
    *(Used for attendance shortage < 75%, overdue fees, debarment warnings, rejected leaves)*
  - **Info**: Text `#0369A1` | Background `#F0F9FF` | Border `#BAE6FD` | Bar `#0284C7`  
    *(Used for circulars, academic notices, syllabus announcements)*

### 1.2 Radii (Strict 2-Tier Discipline)
- **Controls**: `8px` (`rounded-[8px]`) for buttons, text inputs, selects, status badges, and chips.
- **Containers**: `12px` (`rounded-[12px]`) for cards, dialog modals, dropdowns, and data table wrappers.
- No loose `rounded-2xl` or arbitrary radii remaining in components.

### 1.3 Elevation & Shadows
- **Cards**: `none` by default. Crisp 1px borders (`border-neutral-200`) prioritized over muddy blurred shadows.
- **Popovers & Dropdowns**: `0 4px 12px -2px rgba(11, 18, 32, 0.08), 0 2px 6px -1px rgba(11, 18, 32, 0.04)`.
- **Modals**: `0 16px 32px -8px rgba(11, 18, 32, 0.16), 0 4px 8px -2px rgba(11, 18, 32, 0.06)`.

---

## 2. Typography & Numerals

### 2.1 Font Pairing
- **UI Sans**: **Geist Sans** self-hosted locally via `@fontsource/geist-sans` (weights: 400, 500, 600) with fallback to `Plus Jakarta Sans` and system stack (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `sans-serif`). Zero render-blocking CDN requests.
- **Mono Identifiers**: **Geist Mono** self-hosted via `@fontsource/geist-mono` strictly scoped to:
  - Student USNs / Roll Numbers (e.g. `1NT23CS042`)
  - Course Codes (e.g. `CS501`, `CS502`)
  - Transaction & Fee IDs (e.g. `REC-2026-8841`)
  - System Timestamps & IP Addresses
  - Rendered at `text-[11px]` or `text-xs` so identifiers do not visually overpower adjacent prose.
- **Tabular Numerals**: Enforced via `tabular-nums lining-nums` across all attendance percentages, CGPA/SGPA, marks, currency sums (₹), times, and table number columns.

### 2.2 Type Scale
| Level | Size / Line-Height | Weight | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Page Title** | `24px` / `32px` | Semibold (`600`) | `-0.01em` | Screen headers, major dashboard titles |
| **Section Title** | `16px` / `24px` | Semibold (`600`) | `-0.01em` | Card section titles (sentence-case) |
| **Body** | `14px` / `20px` | Regular / Medium | `normal` | General prose, descriptions |
| **Caption** | `12px` / `16px` | Regular (`400`) | `normal` | Secondary labels, helper text |
| **Overline** | `11px` / `16px` | Semibold (`600`) | `0.06em` | Table headers, category labels (uppercase) |
| **Stat Number** | `28px` / `32px` | Semibold (`600`) | `tabular-nums` | Metric card values |

*Heavy all-caps card headers ("TODAY'S CLASS SCHEDULE", "COURSE ATTENDANCE BREAKDOWN") have been systematically converted to clean sentence-case (14/600).*

---

## 3. Iconography Standardization

- **Icon Family**: Exclusively **Lucide React**.
- **Stroke Width**: Locked to `1.5` stroke width across the entire app.
- **Sizing Discipline**:
  - `18px`: Sidebar navigation items, topbar dropdown triggers.
  - `16px` / `w-4 h-4`: Primary action buttons, form inputs, table inline action buttons.
  - `20px` / `w-5 h-5`: Empty states, modal icons.
- **Inline Placement**: Emojis and decorative colored circle wrappers around icons have been removed. Icons sit cleanly inline with associated text labels.
- **Color Logic**: `neutral-500` by default; transitions to `brand-700` when active or hovered.
- **Semantic Mappings**:
  - Dashboard &rarr; `LayoutDashboard`
  - Attendance &rarr; `CalendarCheck`
  - Assignments &rarr; `ClipboardList`
  - Study Materials &rarr; `BookOpen`
  - Examinations &rarr; `FilePenLine`
  - Results & Grades &rarr; `BarChart3`
  - Fees & Payments &rarr; `Wallet`
  - Leave Requests &rarr; `CalendarOff`
  - Messages &rarr; `MessageSquare`

---

## 4. Components Changed & Refined

### 4.1 UI Components (`src/components/ui/`)
- **`Button.tsx`**:
  - Primary button uses `brand-600` fill (`#0F766E`), white text, `brand-700` hover, and 8px control radius.
  - Secondary button uses white surface, 1px neutral border, subtle hover.
  - Focus ring: Visible 2px brand focus ring with offset (`focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2`).
- **`Badge.tsx`**:
  - Unified status pill component with tinted background, matching text, 1px tinted border, and 8px control radius.
  - Semantic variants: `neutral`, `success`, `warning`, `danger`, `info`, `brand`.
- **`Input.tsx`**:
  - Form inputs and selects standardized to 36–40px height with 8px radius.
  - 2px brand focus ring with offset.
  - Always-visible labels with helper and error text slots.
- **`Modal.tsx`**:
  - 12px container radius with `shadow-modal` elevation.
  - Clean dividers, sentence-case header, accessible ESC key dismiss.
- **`Table.tsx`**:
  - 12px container wrapper with sticky header support.
  - 11px uppercase overline header text with `0.06em` tracking.
  - Standardized 44px rows (`h-11`).
  - Right-aligned numeric columns with tabular numerals (`tabular-nums font-mono`).
  - Zebra striping removed; replaced with smooth row hover highlight (`hover:bg-neutral-100/50`).
- **`EmptyState.tsx` & `Pagination.tsx`**:
  - 12px container radii, 8px action buttons, 20px Lucide icons.

### 4.2 Chrome & Navigation
- **`Sidebar.tsx`**:
  - Active item styled with `brand-50` background, `brand-700` text, and a `2px` left border indicator (`border-l-2 border-brand-700`).
  - Count badges unified to a single neutral pill (`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-[8px] bg-neutral-100 text-neutral-600 border border-neutral-200`).
  - Only actionable counts are displayed (e.g. assignments due: `2`, fees due: `1`, messages: `2`); non-actionable counts (subjects, percentage ratios) removed.
- **`Topbar.tsx`**:
  - Header logo wordmark: refined "NIT" brand mark (`bg-brand-600 text-white rounded-[8px]`) + "CSE Nexus" in 600 weight.
  - Active navigation buttons use subtle `brand-50` fill with `brand-700` text (no heavy solid blocks).
  - Avatar initials in `bg-brand-50 text-brand-700 border border-brand-200 rounded-[8px]`.
  - Added Dark Theme toggle in the user profile menu.

### 4.3 Student Dashboard & Domain Logic
- **Attendance Progress Bars**:
  - Replaced dark slate bars with semantic colors:
    - Healthy (>= 85%): Success green (`bg-[#16A34A]`)
    - Watch (75–85%): Warning amber (`bg-[#D97706]`)
    - At Risk (< 75%): Danger red (`bg-[#DC2626]`)
  - Added vertical tick marker at exactly `75%` to indicate the mandatory AICTE/VTU cutoff.
  - Unified the risk threshold to constant `75.0%` everywhere (in `src/lib/tokens.ts`).
- **Class Schedule**:
  - Header derives day name dynamically from current date (e.g., "Tuesday Timetable").
  - Timetable rows display period chips (P1/P2) in neutral pills, subject names in 500 weight, course codes in mono, and room/faculty in secondary text.
  - Ongoing lecture highlighted with `bg-brand-50/70 border border-brand-200/80` and a "Now" brand badge.
- **Fee Due Calculation**:
  - Dynamically calculates overdue duration from real dates. For overdue fees (past due date), displays danger-colored `"Overdue by N days"` instead of generic due text.
- **Shortage Alert Banner**:
  - Warning banner with 3px left accent border (`border-l-[3px] border-l-[#D97706]`) and clear primary action button ("Submit On-Duty / Medical Slip").

### 4.4 Consistency Sweep Across Other Views
- **Dashboards**: Faculty, HOD, Admin, and IT dashboards refactored with 12px containers, 8px controls, sentence-case headers, and deep teal-ink tokens.
- **Global Search Modal & Toast**: Removed lingering `indigo-*` and `rounded-2xl` legacy styles.
- **Legacy Backgrounds**: Swept and replaced all hardcoded `bg-slate-900` instances with tokenized equivalents (`bg-brand-600`, `bg-brand-50`, or `bg-neutral-900`).

---

## 5. Verification & Responsiveness

- **Automated Verification**:
  - Next.js production build (`npx next build`): Compiled successfully (Exit code `0`).
  - Automated test suite (`scripts/e2e-test-suite.mjs`): 201 / 201 tests passed (100%).
  - UI DOM keyword and entity verification (`scripts/verify-ui-dom.mjs`): 35 / 35 checks passed (100%).
- **Viewport Breakpoints Verified**:
  - **1440px (Desktop)**: Full sidebar (256px / `w-64`), multi-column metric grids, full data tables.
  - **1024px (Tablet / Small Laptop)**: Flexible layout columns, sticky topbar with quick dropdowns, responsive table scrolling.
  - **390px (Mobile)**: Off-canvas mobile drawer navigation, touch targets >= 44px, stacked cards, clean typography wrapping.
- **Theme Support**:
  - Light mode (default) and Dark mode both powered by the exact same CSS variable tokens with automatic contrast compliance.

---

## 6. Remaining Issues & Next Steps
- None. All requirements across Steps 0 through 6 have been satisfied, built for production, and verified.
