# CSE Nexus (NIT Portal) — UI Design System

**Version:** 2.0 (`ui/premium-refresh`)  
**Institution:** Navodaya Institute of Technology (NIT), Department of Computer Science & Engineering  
**Reference Direction:** Linear, Stripe Dashboard, Rippling, Deel, Notion — restrained, information-dense, hairline-bordered SaaS/HR workspace UI.  
**Single Source of Truth:** [`src/styles/tokens.css`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/styles/tokens.css), [`tailwind.config.ts`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/tailwind.config.ts), [`src/app/globals.css`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/globals.css), [`src/lib/tokens.ts`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/lib/tokens.ts)

---

## 1. Color Roles & Dark Mode Tokens

All surfaces, borders, text, semantic statuses, and brand actions resolve through CSS custom properties defined in `:root` (light) and `.dark` (layered charcoal dark theme). Components never use raw hex literals (`globals.css` contains only `@media print` `#ffffff` / `#000000`).

### Brand Accent (Deep Teal-Ink)
Used sparingly for primary CTAs, active sidebar indicators, active tabs, and focus rings — no gradients, glow shadows, or multi-hue decorations.

| Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Role |
| :--- | :--- | :--- | :--- |
| `--brand-50` | `#F0FDFA` | `rgba(20, 184, 166, 0.14)` | Active nav item fill, tinted badge/tab fill |
| `--brand-100` | `#CCFBF1` | `rgba(20, 184, 166, 0.22)` | Hover tint inside active chips/surfaces |
| `--brand-200` | `#99F6E4` | `rgba(45, 212, 191, 0.28)` | Active border & subtle brand badge frame |
| `--brand-500` | `#14B8A6` | `#14B8A6` | Focus ring outer glow in dark / accent tick |
| `--brand-600` (`DEFAULT`) | `#0F766E` | `#0F766E` | Solid CTA fill (`5.47:1` contrast with `#FFFFFF`) |
| `--brand-700` | `#115E59` | `#2DD4BF` | Active nav label, link text, brand text accent |
| `--brand-800` | `#134E4A` | `#115E59` | Deep active/pressed tint |
| `--brand-cta` | `#0F766E` | `#0F766E` | `<Button variant="primary">` base background |
| `--brand-cta-hover` | `#115E59` | `#0D9488` | `<Button variant="primary">` hover background |
| `--brand-cta-active` | `#134E4A` | `#115E59` | `<Button variant="primary">` pressed background |

### Cool Neutral Scale (10 Steps + Layered Surfaces)

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--neutral-50` (`--bg-page`) | `#F8F9FA` | `#0B0F17` | Page canvas |
| `--surface` | `#FFFFFF` | `#111827` | Cards, tables, sidebar, topbar, modals |
| `--surface-subtle` | `#FCFCFD` | `#151E2E` | Table headers, modal footers, nested info rows |
| `--neutral-100` | `#F1F3F5` | `#1A2333` | Row hover, sunken filter tracks, neutral badges |
| `--neutral-200` (`border`) | `#E4E7EC` | `#222D3D` | Standard `1px` hairline card/table dividers |
| `--neutral-300` (`input`) | `#D0D5DD` | `#334155` | Input/select control outlines |
| `--neutral-400` | `#98A2B3` | `#64748B` | Placeholders and muted icons |
| `--neutral-500` | `#5B6472` | `#94A3B8` | Secondary captions & overline labels (`5.6:1` on white) |
| `--neutral-600` | `#475467` | `#CBD5E1` | Body prose & subheadings |
| `--neutral-700` | `#344054` | `#E2E8F0` | Field labels & navigation items |
| `--neutral-800` | `#1D2939` | `#F1F5F9` | Emphasized text & active neutral tabs |
| `--neutral-900` (`foreground`) | `#101828` | `#F8FAFC` | Page headings & primary tabular metrics |

### Semantic Tokens
Desaturated status pairs built for WCAG AA readability in both light and dark modes:

| Role | Text (`DEFAULT`) | Tinted Surface (`-bg`) | Hairline Border (`-border`) | Indicator Dot (`-solid`) |
| :--- | :--- | :--- | :--- | :--- |
| `success` | `#15803D` / `#4ADE80` | `#F0FDF4` / `rgba(22,163,74,0.14)` | `#BBF7D0` / `rgba(74,222,128,0.28)` | `#16A34A` / `#22C55E` |
| `warning` | `#B45309` / `#FBBF24` | `#FFFBEB` / `rgba(217,119,6,0.14)` | `#FDE68A` / `rgba(251,191,36,0.28)` | `#D97706` / `#F59E0B` |
| `danger` | `#B91C1C` / `#F87171` | `#FEF2F2` / `rgba(220,38,38,0.14)` | `#FECACA` / `rgba(248,113,113,0.28)` | `#DC2626` / `#EF4444` |
| `info` | `#0369A1` / `#38BDF8` | `#F0F9FF` / `rgba(2,132,199,0.14)` | `#BAE6FD` / `rgba(56,189,248,0.28)` | `#0284C7` / `#0EA5E9` |

---

## 2. Typography & Tabular Numerals

- **UI Sans (`--font-sans`):** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) self-hosted via `next/font/google` in [`src/app/layout.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/layout.tsx) (`display: "swap"`), with `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` fallback.
- **Identifier Mono (`--font-mono`):** `JetBrains Mono` (`400`, `500`, `600`) self-hosted via `next/font/google`, reserved strictly for USNs (`1NT23CS042`), Employee IDs (`CSE-FAC-001`), course codes (`CS501`), bank/receipt IDs, IPs, and timestamps.
- **Tabular Numerals:** `.tabular-nums`, `.tnum`, and `table td` enforce `font-variant-numeric: tabular-nums lining-nums` across percentages, currency (`₹`), CGPA, marks, counts, and schedules.

| Utility Class | CSS Variables / Metrics | Weight | Tracking |
| :--- | :--- | :--- | :--- |
| `.page-title` | `22px` / `28px` | `600` | `-0.02em` |
| `.section-title` | `15px` / `22px` | `600` | `-0.01em` |
| `.card-title` | `14px` / `20px` | `600` | `-0.015em` |
| Body default | `13px` / `20px` | `400` / `500` | Normal |
| Caption / Table meta | `12px` / `16px` | `400` / `500` | Normal |
| `.overline-label` | `11px` / `16px` (`uppercase`) | `600` | `0.06em` |
| `.stat-value` | `26px` / `32px` (mobile-scaled where wide currency is rendered) | `600` | `-0.02em` |

---

## 3. Spacing, Radii, Elevation & Motion

- **Spacing Base:** `4px` Tailwind grid (`p-4` cards, `px-3 py-2.5` ~`44px` table rows, `gap-3` / `space-y-5` layout rhythm).
- **3-Tier Radii (`tokens.css` & `tailwind.config.ts`):**
  - `control` (`--radius-control`): **`6px`** — buttons, inputs, selects, tabs, badges, avatars (`shape="control"`).
  - `container` (`--radius-container`): **`10px`** — cards, stat boxes, banners, panels, table frames, popover menus.
  - `modal` (`--radius-modal`): **`14px`** — dialogs, modals, drawers.
- **Elevation Discipline:**
  - Cards & containers: flat `--shadow-card: none` with `1px solid var(--neutral-200)` borders (`hover:border-neutral-300` for interactive tiles).
  - Floating popovers/dropdowns: `--shadow-popover`.
  - Modals & slide-over drawers: `--shadow-modal` over `bg-neutral-900/40 backdrop-blur-[2px]`.
- **Functional Motion:** `150ms cubic-bezier(0.16, 1, 0.3, 1)` hover/focus/dropdown transitions (`fadeIn`, `skeletonShimmer`). Honored by `@media (prefers-reduced-motion: reduce)` (`0.01ms` animations/transitions).

---

## 4. Icons & Avatar Rules

- **Icon Family:** `lucide-react` exclusively (`strokeWidth={1.5}` in shell, empty states, messages, and modals). All Unicode UI emojis (`📢`) removed.
- **Icons Inline Only:** No decorative colored circles or tinted rounded squares wrapping icons. Empty states use quiet `bg-neutral-100 border border-neutral-200` (`rounded-[10px]`) frames or `bg-brand-50 border-brand-200`.
- **Avatars (`src/components/ui/Avatar.tsx`):** Centralized photo renderer with `onError` + `naturalWidth === 0` cached-failure detection, automatically falling back to initials (e.g., `NR`, `AK`, `RK`, `SA`) in `neutral` or `brand` surface tones across sizes `xs` (`24px`) through `xl` (`48px`) and shapes `control` (`6px`), `container` (`10px`), or `circle`.

---

## 5. Standardized UI Primitives

All primitives live in `src/components/ui/`:
- **`Button`** (`primary`, `secondary`, `outline`, `ghost`, `danger`; sizes `xs` `28px`, `sm` `32px`, `md` `36px`, `lg` `40px`; `loading` spinner; visible `brand-600` offset ring).
- **`Badge`** (`neutral`, `success`, `warning`, `danger`, `info`, `brand`; `sm` `22px` & `md` `24px`; `rounded-[6px] whitespace-nowrap tabular-nums`; optional `dot` status indicator).
- **`Avatar`** (resilient image + initials fallback).
- **`Input` / `Select` / `Textarea` / `Switch`** (consistent `36px–40px` height on inputs/selects, `rounded-[6px]`, accessible label association, focus ring, helper/error text, custom accessible `Switch` replacing raw checkboxes).
- **`Table`** (sticky uppercase `11px` `.overline-label` headers on `bg-surface-subtle`, hairline row dividers `divide-neutral-100`, subtle hover highlight, zero zebra striping).
- **`Modal` & `ConfirmDialog`** (`14px` container radius, `Esc` dismissal, scroll lock, semantic confirmation buttons).
- **`Breadcrumbs`, `Pagination`, `EmptyState`, `ErrorState`, `SkeletonLoader`** (unified border/token chrome, `.skeleton-shimmer` loaders).

---

## 6. Canonical Status Mapping (`getStatusVariant`)

Implemented in [`src/lib/tokens.ts`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/lib/tokens.ts) and used consistently across tables, badges, and messaging chips:

| Semantic Variant | Canonical Domain Status Strings |
| :--- | :--- |
| **`success`** | `Active`, `Approved`, `Disbursed`, `Paid`, `Cleared`, `Admitted`, `Present`, `Healthy`, `On Track`, `Balanced`, `Eligible`, `Passed`, `Graded`, `Submitted`, `Operational`, `Completed`, `Marked`, `Verified`, `Selected` |
| **`warning`** | `Pending`, `Processing`, `Partial`, `Under Review`, `Watch`, `Late`, `Hold`, `Underloaded`, `Degraded`, `Upcoming`, `Medium`, `Due` |
| **`danger`** | `At Risk`, `Rejected`, `Absent`, `Overdue`, `Shortage`, `Attendance Shortage`, `Overloaded`, `Failed`, `High`, `Debarred`, `On Hold`, `Closed` |
| **`info`** | `On Duty`, `Applied`, `Info`, `Scheduled`, `Low`, `Open`, `Ongoing`, `In Progress` |
| **`neutral`** | Unmatched / informational tags (`Faculty`, course codes, section pills) |
