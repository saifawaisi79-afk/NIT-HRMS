# COLOR_SYSTEM — NIT Portal (CSE Nexus)

A restrained warm-stone, deep-teal, and minimal-brass color system implemented centrally in [src/styles/tokens.css](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/styles/tokens.css), exposed via Tailwind in [tailwind.config.ts](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/tailwind.config.ts), and mirrored programmatically in [src/lib/tokens.ts](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/lib/tokens.ts).

---

## 1. 60-30-10 Balance

- **60% Warm Neutrals (`#F6F5F1` / `#FFFFFF` / `#FBFAF7`):** Page canvas contrast against crisp white elevated card surfaces (`1px` border `#E6E3DA` + `0 1px 2px rgba(19, 32, 31, 0.04)`).
- **30% Ink & Deep Teal (`#13201F` / `#0A2523` / `#0B4F4A`):** Ink typography, deep ink-teal navigation rail (`#0A2523`), primary CTAs, active tabs, and dashboard top-accent stripes.
- **10% Semantic & Brass Accent:** Low-saturation status pills/banners/meters (`success`, `warning`, `danger`, `info`) plus sparing brass gold highlights (`accent-500` `#BE8F3E`, `≤ 5%` of UI chrome).

---

## 2. Token Reference (Light Mode & Layered Dark Mode)

| Role | CSS Variable | Light Hex | Dark Hex | Contrast Notes |
| --- | --- | --- | --- | --- |
| App Canvas | `--bg-app` / `--neutral-50` | `#F6F5F1` | `#0B1413` | Warm stone / deep teal-black base |
| Card Surface | `--surface` | `#FFFFFF` | `#111C1B` | Elevated card chrome |
| Subtle Surface | `--surface-subtle` | `#FBFAF7` | `#172624` | Table headers, secondary panels |
| Border | `--neutral-200` | `#E6E3DA` | `#223634` | Hairline card & table row dividers |
| Border Strong | `--neutral-300` | `#D3CFC3` | `#2F4845` | Secondary buttons & inputs |
| Ink Primary | `--neutral-900` | `#13201F` | `#E7EFEC` | `16.75:1` light / `14.89:1` dark |
| Text Secondary | `--neutral-600` | `#46544F` | `#B4C6C1` | `7.95:1` light / `9.78:1` dark |
| Text Muted | `--neutral-500` | `#5E6B66` | `#8FA59F` | Adjusted from `#7B8782` (`3.73:1`) to pass AA (`5.57:1` on white, `5.10:1` on `#F6F5F1`) |
| UI Icons / Placeholder | `--neutral-400` | `#7B8782` | `#6E847E` | Muted non-body UI chrome |
| Primary Brand CTA | `--brand-700` / `--brand-cta` | `#0B4F4A` | `#11695F` | `9.41:1` white-on-CTA light / `6.54:1` dark |
| CTA Hover / Active | `--brand-800` / `--brand-900` | `#083D39` / `#062F2C` | `#0B4F4A` / `#083D39` | Deepened solid states, no gradients |
| Links & Focus Border | `--brand-600` | `#11695F` | `#2AB09E` | `6.54:1` light / `6.47:1` dark |
| Active Nav Bar / Ring | `--brand-500` | `#1A8678` | `#1A8678` | Sidebar left indicator & `3px` 40% focus ring |
| Tint Selected Bg / Avatar | `--brand-50` / `--brand-100` | `#EAF4F2` / `#D5EAE6` | `rgba(26,134,120,0.16)` | Active tabs, row hover (`--row-hover`), avatar initials (`brand-100`/`brand-800`) |
| Brass Accent | `--accent-500` / `--accent-100` | `#BE8F3E` / `#F3E7CE` | `rgba(190,143,62,0.18)` | `#7D581B` text (`5.22:1` on `#F3E7CE`) |

### Deep Ink-Teal Sidebar (`Sidebar.tsx`)

| Element | CSS Variable | Value |
| --- | --- | --- |
| Sidebar Surface | `--sidebar-bg` / `--sidebar-surface` | `#0A2523` / `#0F302D` (`#081A18` / `#0C2321` dark) |
| Inactive Nav Link | `--sidebar-text` | `#C9D8D4` (`10.95:1` AA on `#0A2523`), icons `80%` opacity |
| Hover Nav Item | `--sidebar-hover` | `#12332F` with white text |
| Active Nav Item | `--sidebar-active-bg` | `#14403B` (`11.5:1` white text) + `3px` `brand-500` (`#1A8678`) left bar |
| Section Overlines | `--sidebar-label` | `#7F9B96` (`5.4:1` AA on `#0A2523`, tuned from `#6F8B86` `4.39:1`) |

---

## 3. Canonical Semantic Status Mapping (`getStatusVariant`)

| Status Intent | Variant | Text / Icon (`--token`) | Tint Bg | Border | Examples |
| --- | --- | --- | --- | --- | --- |
| Positive / Complete | `success` | `#276D4F` (`5.43:1` on tint) | `#E6F3EC` | `#BFDDCD` | Active, Approved, Disbursed, Paid, Cleared, Admitted, Present, Healthy, Balanced, Operational |
| Attention / Pending | `warning` | `#84590E` (`5.48:1` on tint) | `#FBF1DC` | `#EBD3A0` | Pending, Processing, Partial, Watch, Provisional Hold, Under Review, Late, Upcoming, Underloaded |
| Critical / Blocked | `danger` | `#B3382C` (`5.12:1` on tint) | `#FBEAE7` | `#EDBFB8` | At Risk, Rejected, Absent, Overdue, Overloaded, Failed, High, Debarred, On Hold |
| Informational / Record | `info` | `#2C5F8A` (`5.81:1` on tint) | `#E7EFF6` | `#BCD0E3` | Applied, On-Duty, Notice, Scheduled, Ongoing, Open |
| Portal / Neutral Workspace | `brand` | `#0B4F4A` | `#EAF4F2` | `#D5EAE6` | Self-Service, Academic & Teaching, Dept. Management, College Admin, Messaging roles |
| Neutral Category | `neutral` | `#46544F` | `#FBFAF7` | `#E6E3DA` | Lecture, Practical, Semesters, Environments |
| Highlight / Rank (≤ 5%) | `accent` | `#7D581B` | `#F3E7CE` | `#E2CCA2` | Optional highlight badges |

*(Note: `--success-solid: #2F7D5B` and `--warning-solid: #9A6A12` remain the fill colors for solid progress bars and indicator dots, while text paired on tinted badges/banners uses the AA-adjusted `#276D4F` and `#84590E` tokens.)*

---

## 4. Component Rules Summary

- **Buttons (`Button.tsx`):** `primary` (`brand-700` -> `brand-800` hover -> `brand-900` active, white text, `3px` `brand-500` 40% focus ring), `secondary` (`white`, `border-strong`, `ink`, `surface-subtle` hover), `ghost` (`brand-50` hover), `danger` (`danger-solid`). Zero gradients.
- **Tables (`Table.tsx` & module tables):** `surface-subtle` (`#FBFAF7`) header with `text-muted` overline, `border` (`#E6E3DA`) row dividers, `row-hover` (`brand-50` at low opacity), selected rows `bg-brand-50`.
- **Alerts & Toasts:** Shortage banners use `warning-bg`, `warning-border`, `warning` text, ink title, and `brand-700` primary CTA; toasts sit on crisp `surface` with `3px` semantic left bar and ink copy.
- **Progress Bars (`StudentDashboard.tsx`, `ITDashboard.tsx`):** Track uses `border` (`#E6E3DA` / `bg-neutral-200`) with semantic fill (`success-solid` / `warning-solid` / `danger-solid` or `brand-700` for neutral resource telemetry).

---

## 5. Deferred Improvements Requiring Layout or Logic Changes

1. **Interactive Chart Widgets (Dashboard Visualizations):** Although `charts` token sequence (`brand-700`, `brand-500`, `accent-500`, `info`, neutral grays) is registered in [src/lib/tokens.ts](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/lib/tokens.ts), adding new chart widgets onto dashboards was deferred so page structure and sections remain untouched.
2. **Hardcoded Focus Class Consolidation in Inline Form Controls:** Some module pages keep inline `focus:ring-*` / `border-neutral-300` utility strings rather than migrating to `<Input>` / `<Select>` wrappers so DOM structure and element attributes referenced by handlers remain identical.
3. **Persistent Dark Mode Storage:** Theme switching toggles `.dark` cleanly in-session without altering auth/context state; persisting across hard refreshes via `localStorage` is deferred as state logic.
