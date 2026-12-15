# CSE Nexus Design System (`DESIGN.md`)

**Navodaya Institute of Technology, Raichur — Department of Computer Science & Engineering**

---

## 1. Design Principles

- **Quiet Academic Editorial × Linear Precision**: Calm warm alabaster surfaces in light mode (`#F5F3EE`) paired with deep pine-charcoal dark surfaces (`#09100F`) — zero neon accents, zero SaaS purple gradients, and zero heavy box-on-box outlines.
- **Restrained Hierarchy**: Contrast comes from subtle surface elevation (`--surface`, `--surface-raised`, `--surface-subtle`, `--surface-sunken`), multi-layer ambient shadows, and typographic contrast (`Newsreader` display serif + `Geist Sans` UI + `Geist Mono` identifiers).
- **Signal Over Decoration**: Color is reserved for status meaning and primary actions. `StatusDot` replaces cluttered multi-colored pill badges inside tables and feeds; pills (`Badge`) are used sparingly for structural taxonomies and counters.
- **Responsive & Keyboard-First**: Left sidebar collapses cleanly cleanly to an icon rail on desktop and a slide-over drawer + 44px bottom navigation tab bar on mobile (`< 1024px`). Full support for `⌘K / Ctrl+K` Command Palette, `?` shortcut cheat sheet, and `g + <key>` navigation chords.

---

## 2. Design Tokens (`src/styles/tokens.css` & `tailwind.config.ts`)

### Typography (Self-Hosted via `next/font/local`)
| Token | Font Stack | Use Case |
| --- | --- | --- |
| `--font-serif` | `Newsreader`, Georgia, serif | Hero greetings, page titles (`.hero-title`, `.page-title`), large focal stats |
| `--font-sans` | `Geist`, system sans-serif | UI controls, body copy (`13px/20px`), tables, navigation |
| `--font-mono` | `Geist Mono`, monospace | USNs (`1NT23CS042`), course codes (`CS501`), emp IDs, receipts |

All numeric columns, times, percentages, and INR currency values use `font-variant-numeric: tabular-nums`.

### Color Roles
| Token Group | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--bg-canvas` / `--bg-page` | `#F5F3EE` | `#09100F` | Application warm alabaster / obsidian-pine canvas |
| `--surface` | `#FFFFFF` | `#0F1A18` | Primary content cards & tables |
| `--surface-raised` | `#FDFCF9` | `#152422` | Hero cards, elevated surfaces |
| `--surface-subtle` | `#FAF8F4` | `#182926` | Table headers, secondary panels |
| `--brand-cta` / `--brand-700` | `#0A4A43` | `#15776B` / `#55C9B9` | Signature institutional pine CTA & active highlights |
| `--accent-500` | `#B88735` | `#C89643` | Warm brass highlight used sparingly for distinction marks |
| `--sidebar-bg` | `#0B211F` | `#071312` | Fixed architectural rail for module navigation |
| `--success` / `--warning` / `--danger` / `--info` | `#226649` / `#87580C` / `#AE3227` / `#265984` | `#63C499` / `#E6B554` / `#EC8479` / `#7CB2DD` | WCAG AA semantic indicators (`StatusDot`, bars, callouts) |

### Radii & Elevation Tiers
- **Radii**: `--radius-micro` (`4px`), `--radius-control` (`6px`), `--radius-panel` (`10px`), `--radius-container` (`14px`), `--radius-modal` (`18px`).
- **Elevation**: Layered low-opacity strokes (`0 0 0 1px rgba(...)`) combined with soft depth steps (`--shadow-card`, `--shadow-elevated`, `--shadow-bento`, `--shadow-popover`, `--shadow-modal`).

---

## 3. Shared Component Primitives

Inspect live components in both Light and Dark mode at `/design`:
- **Layout & Navigation**: `Sidebar` (collapsible rail + mobile `>= 44px` bottom tab bar), `Topbar` (slim header with breadcrumbs, `⌘K` search, `?` shortcuts, light/dark toggle, messages, notifications, profile menu), `CommandPalette` (`GlobalSearchModal`), `ShortcutHelpModal`, `PageHeader`.
- **Feedback & Indicators**: `StatusDot`, `Badge`, `InlineCallout` (actionable banner replacing saturated warning boxes), `ToastContainer`, `EmptyState`, `ErrorState`, `DataState`, `SkeletonLoader`.
- **Data Display & Inputs**: `StatCard` (`hero`, `sparkline`, `compact`, `actionable`), `DataTable` (sorting, filtering, column visibility, density toggle, CSV export, pagination, responsive mobile cards), `Tabs` (Framer Motion `layoutId` slider), `Drawer`, `Modal`, `ConfirmDialog`, `FormField`, `Timeline`, `Avatar`.
- **Visualizations & Print Documents**: `AttendanceRadial` (with 75% AICTE notch), `AttendanceCalculator` (live class skip/recovery simulator), `AttendanceHeatmap` (16-week grid), `CgpaSparkline`, `TimetableGrid` (`Week Grid` / `Day Focus`), `StudentIdCardModal`, `AttendanceSheetModal`.

---

## 4. Navigation Shortcuts

- `⌘K` / `Ctrl+K`: Open Command Palette (search pages, course codes, faculty, students, notices, and actions)
- `?`: Open Keyboard Shortcuts guide
- `g then d`: Jump to Dashboard
- `g then a`: Jump to Attendance
- `g then t`: Jump to Timetable Matrix
- `g then s`: Jump to Curriculum & Subjects
- `g then f`: Jump to Fees & Payments (Salary on Faculty role)
- `g then m`: Jump to Messages
- `g then r`: Jump to Results (Students) or Reports (Staff)
