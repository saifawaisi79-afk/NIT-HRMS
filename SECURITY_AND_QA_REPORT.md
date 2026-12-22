# Security Checklist, QA Verification Report & Decisions

## 1. Automated Verification Summary

| Check | Command | Observed Result | Scope & Notes |
| :--- | :--- | :--- | :--- |
| TypeScript check | `npx tsc --noEmit` | **Passed (exit 0)** | Full repo after final source edit |
| Unit / Security tests | `npm test` (`vitest run`) | **11 / 11 passed** | `tests/security-and-onboarding.test.ts` (hierarchy matrix, CSPRNG temp password policy, bcrypt hashing, audit sanitization, opaque token digest, CSV formula-injection neutralization & quoted parsing, ID templates, JWT tamper rejection) |
| Production build | `prisma generate && next build` | **Passed (exit 0)** | 69/69 routes + Edge Middleware compiled cleanly with zero Edge/compile warnings |
| Live E2E + Concurrency | `node scripts/verify-onboarding-e2e.mjs` | **54 / 54 passed** | Executed against live production server (`next start`) connected to MongoDB Atlas (Setup Mode Direct Entry, Locking `requireAuth=true`, Forged Cookie Rejection, Cross-Portal Guard, 48 core chain/anti-IDOR/concurrency/CSV checks; cleaned via `node prisma/seed.js --clean` before & after) |
| Headless Browser Walkthrough | Headless Chrome CDP (`1440x900` & `390x844`) | **12 / 12 views verified** | Verified 1-click Direct Entry (`Setup Mode`), Portal Cards → Login Form transition, and all 5 role portals with zero console errors (`[]`), zero page errors (`[]`), and zero horizontal overflow (`scrollWidth === innerWidth`) |
| ESLint (`npm run lint`) | `next lint` | **Not run (interactive setup prompt)** | `eslint` / `.eslintrc` is not installed in `devDependencies` (not added to preserve dependency discipline) |

---

## 2. Live E2E Chain & Negative Security Path Results (`54 / 54 Passed`)

Verified sequentially against MongoDB Atlas in `scripts/verify-onboarding-e2e.mjs`:

0. **Setup Mode Direct Entry & Auth Mode Endpoint (2/2):** `/api/system/auth-mode` reports `setupMode: true` initially; `POST /api/auth/direct-entry` enters Administration cleanly while open onboarding mode is active.
1. **Unauthenticated & Spoofed-Header Rejection (8/8):** All protected endpoints (`/api/workspace`, `/api/onboarding/hods`, `/api/masters/departments`, `/api/students`, `/api/faculty`, `/api/audit-logs`, `/api/messages/conversations`) return `401` even when forged `x-portal-role` and `x-user-id` headers are sent; unauthenticated page requests to `/onboarding/hods` redirect (`307`) to `/login`.
2. **Bootstrap Admin Auth, Portal Matching, Rotation & Auth Lock (10/10):** Rejects mismatched portal sign-in (`403`), generic `401` on invalid credentials, `mustChangePassword: true` API block (`403 PASSWORD_CHANGE_REQUIRED`), reuse rejection (`400`), successful initial rotation (`200`), immediate invalidation of prior JWT session (`401` on `/api/auth/me`), toggling `PATCH /api/settings` `requireAuth: true`, blocking `POST /api/auth/direct-entry` (`403`), and ignoring forged `csex_setup_portal` cookies (`401`).
3. **Administration Masters (3/3):** Created `CSE` and `ECE` departments, active Academic Year `2026-27`, and Sections `V-A` & `V-B`.
4. **Admin → HOD Onboarding & Hierarchy Guard (3/3):** Provisioned `NIT-CSE-H-001` atomically, blocked second active HOD for the same department (`409`), and blocked `ADMIN` from calling `/api/onboarding/faculty` directly (`403`).
5. **HOD Login, Anti-IDOR & Parallel ID Concurrency (8/8):** Rotated HOD password, blocked cross-department tampered `departmentId` (`ECE`) payload (`403`), blocked upward HOD creation (`403`), onboarded `NIT-CSE-F-001` assigned to `V-A`, rejected duplicate email (`409`), executed **4 parallel `POST /api/onboarding/faculty` calls** producing **4 collision-free sequential IDs**, and blocked soft-deactivating faculty bound to active section assignments (`409`).
6. **Faculty Login, Section Scope & Bulk CSV Import (5/5):** Rotated Faculty password, blocked creating a student in unassigned Section `V-B` (`403`), created student `1NT24CSE001` in `V-A`, verified Bulk CSV `?mode=preview` (accepted 1 valid row, rejected duplicate-email and wrong-section rows with reasons), and committed `1NT24CSE002` with one-time credential generation.
7. **Student Sign-In & Least-Privilege Matrix (9/9):** Student rotated password and received `403` across `POST /api/onboarding/{hods,faculty,students}`, `GET /api/audit-logs`, `GET /api/students`, `GET /api/faculty`, and `POST /api/masters/departments`; `/api/workspace` returned only the student's own 1 profile row (`1NT24CSE001`).
8. **Credential Reset, Regeneration & Brute-Force Lockout (6/6):** Admin reset of HOD credentials issued a new one-time password and immediately invalidated the HOD's active session (`401`); Faculty credential regeneration issued `1NT24CSE003` and revoked the student's session (`401`); 5 failed attempts triggered lockout blocking even the valid password with generic `401`; `AuditLog` entries verified with zero plaintext passwords present.

---

## 3. Security Checklist Verification

| Control | Implementation & Verification | Status |
| :--- | :--- | :--- |
| Server-side RBAC & Scope | `withAuth` + `ALLOWED_ONBOARD_TARGET` (`src/lib/roles.ts`, `src/lib/auth-server.ts`) + per-department / per-section queries | **Verified** |
| Schema validation & ORM safety | Zod v4 validation (`src/lib/schemas.ts`) + Prisma MongoDB parameterized ORM | **Verified** |
| Zero secrets in repo | `.env` gitignored; `.env.example` documents required keys; `prisma/dev.db` removed via `git rm` | **Verified** |
| Plaintext password non-storage | `bcryptjs` hashing + one-time creation/reset response + `sanitizeAuditMetadata` stripping password/token keys | **Verified** |
| Brute-force & rate limiting | MongoDB `LoginAttempt` throttling (`429`) + per-account lockout (`maxLoginAttempts`, `lockoutMinutes`) | **Verified** |
| Session integrity & revocation | `httpOnly`, `sameSite=lax`, HMAC-SHA256 `csex_session` JWT verified against DB `Session` & `User.tokenVersion` | **Verified** |
| CSRF & security headers | `verifyCsrfOrigin` Host/Origin validation on mutating requests; `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` in `src/middleware.ts` | **Verified** |
| Concurrency-safe ID sequence | MongoDB `$runCommandRaw` `findAndModify` `$inc: { seq: 1 }` on `IdCounter` tested under 4x parallel onboarding | **Verified** |
| CSV import & export hardening | `.csv` file validation, 512 KB / 200-row limits, formula-injection escaping (`=`, `+`, `-`, `@` prefixed with `'`) in `src/lib/security.ts` & `src/lib/csv.ts` | **Verified** |

---

## 4. Browser Verification Note & Visual Captures

- Interactive Chrome DevTools (`browser` subagent) could not attach to the user's open Chrome session because remote debugging (`DevToolsActivePort`) was not enabled in `chrome://inspect/#remote-debugging`.
- Full rendered visual verification was performed using an isolated headless Chrome instance (`chrome.exe --headless=new`) driving the live Next.js production UI across login, password rotation, and empty states for all 5 portals (`1440x900` & `390x844`), confirming zero console errors, zero page errors, zero horizontal overflow, and clean hydration after initial password rotation.
- **Note on defect caught during visual QA:** Initial empty-state screenshots revealed a stale closure guard in `refreshWorkspace()` inside `src/context/DepartmentContext.tsx` (`if (!authUser || authUser.mustChangePassword) return;`) that kept dashboards blank immediately after `/change-password` until browser reload. Fixed by hydrating `GET /api/auth/me` first inside `refreshWorkspace()`, rebuilt cleanly, re-captured all portal empty-state screenshots, and re-ran the full 48/48 E2E suite after the fix.

---

## 5. Deliberately Left Out / Pending Phase Items

- **Course / Subject Master CRUD & Exam/Fee/Salary/Admission Write Flows:** Departments, Academic Years, Sections, Faculty-Section Assignments, Settings, and full User/HOD/Faculty/Student onboarding were built cleanly against MongoDB. Full DB write endpoints for Timetable slots, Subjects catalog creation, Exams/Results grading, Admissions intake, and Salary payroll generation remain as empty-ready modules for a subsequent academic-modules phase.
- **Vercel / Production Bootstrap Decisions Needed:**
  1. Ensure `AUTH_SECRET`, `ADMIN_ID`, `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_INITIAL_PASSWORD` are configured in Vercel Environment Variables, then run `npx prisma db push && npm run db:seed` against production MongoDB Atlas once.
  2. Configure `RESEND_API_KEY` and `SMTP_FROM` if automated credential/password-reset emails are desired (otherwise the app defaults to printable/CSV one-time credential slips and onboarder-managed password resets).
