# CSE Nexus — Motion System (`MOTION.md`)

A restrained, accessible, 60fps micro-interaction architecture applied uniformly across all **CSE Nexus** portals (`Student`, `Faculty`, `HOD`, `Administration`, `IT`), authentication views, messaging, and printable documents.

---

## 1. Centralized Motion Tokens ([`src/lib/motion.ts`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/lib/motion.ts))

### Durations
| Token | Seconds | Milliseconds | Intended Scope |
| :--- | :---: | :---: | :--- |
| `instant` | `0.10s` | `100ms` | Overlay exits, tooltip close, tactile press feedback |
| `fast` | `0.15s` | `150ms` | Hover shifts, popover menus, inline field states, sort icons |
| `base` | `0.20s` | `200ms` | Route enter transitions, modal entrance, queue row settle |
| `moderate` | `0.30s` | `300ms` | Edge-slide drawers, mobile navigation sheet, tooltip open delay |
| `slow` | `0.45s` | `450ms` | Page-level reveal choreography & simulation bars |
| `chart` | `0.68s` | `680ms` | Radial ring progress, area sparkline draw-in, Recharts bars |

### Easing & Spring Physics
- **Enter (`easeOut`):** `cubic-bezier(0.16, 1, 0.3, 1)` — crisp deceleration without bounce.
- **Exit (`easeIn`):** `cubic-bezier(0.7, 0, 0.84, 0)` — exits are faster than entrances.
- **Move (`easeInOut`):** `cubic-bezier(0.4, 0, 0.2, 1)` — balanced positional shifts.
- **Gentle Spring (`gentle`):** `type: "spring", stiffness: 300, damping: 30` — shared `layoutId` rail, toast slide, queue collapse.
- **Snappy Spring (`snappy`):** `type: "spring", stiffness: 360, damping: 28` — button release, switch thumb, interactive card lift.
- **Badge Pop (`badge`):** `type: "spring", stiffness: 420, damping: 24` — sidebar/queue counter updates.

### Distance & Stagger Rules
- **Stagger interval:** `35ms` (`0.035s`) between siblings, strictly capped at **8 staggered items** via `staggerDelayForIndex(index)`. Items `>= 8` appear concurrently with item `8`.
- **Reveal distance:** `4–8px` upward offset (`revealY: 8`, `subtleY: 4`, `tooltipY: 2`).
- **Scale limits:** Press `0.97`, popover/modal origin `0.96`, hover nudge `<= 1.02` (`y: -2px` on interactive cards).
- **GPU Compositing:** Animations animate `transform` and `opacity` only (zero animated `blur` filters or layout thrashing).

---

## 2. Reusable Primitives & Hooks

### [`src/components/ui/Motion.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/Motion.tsx)
- **`MotionProvider`:** Wraps [`MainLayoutContent.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/layout/MainLayoutContent.tsx) with `<MotionConfig reducedMotion="user">` so OS motion preferences propagate to every Framer Motion primitive.
- **`useCountUp` / `CountUpNumber` / `AnimatedNumber`:** Runs `0 -> target` once on first view (`useInView`, `once: true`) with cubic ease-out and `tabular-nums`, keeps the final value in an `sr-only` span for screen readers, formats Indian currency (`indianFormat`) continuously, and briefly highlights on subsequent live updates.
- **`StaggerGroup` & `StaggerItem`:** Orchestrates initial section reveals once on mount without re-triggering on filter changes.
- **`Reveal`:** Viewport-once entrance with 8-sibling stagger cap.
- **`PageTransition`:** Fast `200ms` fade + `8px` upward enter transition on route change while preserving `initial={false}` on initial load so LCP and navigation are never delayed.
- **`PresenceCollapse` & `InteractiveCard`:** Collapsible callout/filter container and `-2px` clickable card wrapper.

### Global CSS Motion Helpers ([`src/app/globals.css`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/globals.css))
- `.motion-shake`: `250ms` horizontal validation shake on input errors or async failure.
- `.motion-bell-wiggle`: single `450ms` rotation wiggle on unread notification increase.
- `.motion-attention-once`: non-looping single pulse on high-priority `InlineCallout` CTAs.
- `.toast-progress-bar`: synchronized auto-dismiss bar pausing automatically on hover/focus.
- **`@media print`:** Explicitly sets `animation: none !important; transition: none !important;` so ID cards, attendance sheets, hall tickets, fee receipts, and payslips print statically.
- **`@media (prefers-reduced-motion: reduce)`:** Disables movement, shakes, pings, and shimmer loops while keeping clean instant state swaps.

---

## 3. Shared Component Matrix
- **Buttons ([`Button.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/Button.tsx)):** Tactile `scale(0.97)` tap + spring release, fixed-width inline spinner (`loading` / auto-detected Promise), 1s check morph on completion, 250ms shake on error, keyboard-only `focus-visible` ring, `disabledReason` tooltip, and `aria-live="polite"` status text.
- **Navigation ([`Sidebar.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/layout/Sidebar.tsx), [`Topbar.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/layout/Topbar.tsx), [`Tabs.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/Tabs.tsx)):** Shared `layoutId` active indicator rail, icon hover nudge, badge counter spring pop, chord `g →` badge, `⌘K` modifier highlight, origin-scaled popovers, and smooth sun/moon theme icon transition.
- **Overlays ([`Modal.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/Modal.tsx), [`Drawer.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/Drawer.tsx), [`ConfirmDialog.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/ConfirmDialog.tsx), [`ShortcutHelpModal.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/ShortcutHelpModal.tsx), [`GlobalSearchModal.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/common/GlobalSearchModal.tsx)):** Backdrop fade + panel enter/exit + automatic focus return to trigger on close.
- **Toasts ([`ToastContainer.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/common/ToastContainer.tsx)):** Spring slide-in, swipe-to-dismiss (`drag="x"`), pause-on-hover timer + progress hairline, smooth stack reflow, and preserved Undo support.
- **Forms & Tables ([`Input.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/Input.tsx), [`FormField.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/FormField.tsx), [`DataTable.tsx`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/components/ui/DataTable.tsx)):** Spring `Switch` thumb, fading valid check, animated error reveal + shake, rotating sort chevron, column dropdown popover, and zero row stagger on data-heavy tables.

---

## 4. Do / Don't Guidelines

### Do
- **Do** reuse `MOTION_TRANSITIONS`, `MOTION_SPRINGS`, and `MOTION_DISTANCES` from `src/lib/motion.ts`.
- **Do** keep button handlers synchronous so animations never delay clicks, submissions, or route changes.
- **Do** render final numeric targets inside `CountUpNumber` (`sr-only` + `tabular-nums`) for assistive tech.
- **Do** test changes in [`/motion-playground`](file:///c:/Users/dell/Desktop/NIT%20HRMS%20DEMO/src/app/motion-playground/MotionPlaygroundClient.tsx) (`npm run dev` only) with `prefers-reduced-motion` toggled on.

### Don't
- **Don't** stagger large table rows (`attendance`, `exams`, `students`, `fees`, `audit-logs`) or re-trigger entrance stagger on search/filter state changes.
- **Don't** add hover-lift animations to static informational cards.
- **Don't** animate layout properties (`width` / `height` on cards where `transform` works) or leave infinite animations running outside the subtle `2s` live indicator and skeleton shimmer.
- **Don't** break `@media print` suppression or strip focus restoration from overlays.
