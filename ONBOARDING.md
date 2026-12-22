# Institutional Onboarding & Authentication Architecture (`CSE Nexus`)

## 1. Environment Variables & Bootstrap Setup

Configure the required variables in `.env` (see `.env.example`):

- `DATABASE_URL` / `MONGODB_URI`: MongoDB Atlas replica-set connection string.
- `AUTH_SECRET`: Minimum 32-byte random hex/base64 signing secret for session JWTs (`csex_session` cookie).
- `ADMIN_ID` (or `ADMIN_LOGIN_ID`), `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_INITIAL_PASSWORD`: Initial Administration bootstrap account created by `prisma/seed.js` (zero credentials hardcoded in source).
- Optional Email (`RESEND_API_KEY`, `SMTP_FROM`): When unset, email delivery is skipped gracefully and onboarding issues printable / CSV one-time credential slips.

### Commands
```bash
npx prisma db push          # Sync MongoDB collections and unique/composite indexes
npm run db:seed             # Idempotently create SystemSettings + single Bootstrap ADMIN account
npm run db:reset-clean      # Clear all collections and reset cleanly to Bootstrap ADMIN only
```

First sign-in with the bootstrap Admin (`mustChangePassword: true`) redirects immediately to `/change-password` and enforces setting a new personal password (>= 10 chars, upper, lower, digit, special character, non-repeating).

---

## 2. Hierarchy & Server-Enforced Permissions

| Actor Role | Can Onboard | Scope Enforcement (Server-Side) | Credential / Status Actions |
| :--- | :--- | :--- | :--- |
| **ADMIN** (`Administration`) | **HOD** only | Manages Departments, Academic Years, Sections, System Settings (`ID Formats`) & HODs (`1 active HOD per department`) | Edit, Reset Password, Regenerate Credentials, Soft Deactivate (blocked if dept still has active faculty) |
| **HOD** | **Faculty** only | `departmentId` strictly locked to HOD's own department; cannot target another department or create HOD/Admin | Edit, Reset Password, Regenerate Credentials, Soft Deactivate (blocked if assigned to active sections/subjects) |
| **FACULTY** | **Student** only | `sectionId` verified against `FacultySectionAssignment`; cannot enroll students in unassigned sections or create Faculty/HOD | Edit, Reset Password, Regenerate Credentials, Soft Deactivate / Reactivate for students in assigned sections |
| **STUDENT** | None (`403`) | Self-service profile, own attendance, own fees, own results, own leaves | Self password rotation only |
| **IT** | None (`403`) | Read-only system health (`/api/system/health`), directory & full `AuditLog` inspection | Cannot onboard, reset passwords, or deactivate users |

Privilege escalation checks (`canOnboardRole`, `isHigherOrEqualRole`) reject same-level or upward modifications with HTTP `403` and log `PERMISSION_DENIED` events in `AuditLog`.

---

## 3. Master Data Prerequisites (Admin Portal)

1. **Departments** (`/masters/departments`): Code (e.g. `CSE`), Name, Building, Phone.
2. **Academic Years** (`/masters/academic-years`): Label (`2026-27`), Start/End dates, Odd/Even cycle, Current flag.
3. **Sections & Assignments** (`/masters/sections`): Section name (`V-A`), Semester (`1–8`), Department, Academic Year, and `FacultySectionAssignment` mapping (`ADMIN` or owning `HOD`).

---

## 4. Atomic Login ID Generation & Configurable Formats

Login IDs are generated sequentially via MongoDB `findAndModify` (`$inc: { seq: 1 }`, `upsert: true`) on the `IdCounter` collection (`src/lib/id-generator.ts`), preventing collisions under parallel onboarding. Admins configure templates in **Settings > ID Formats & Policy** (`SystemSettings`):

- **Student USN (`STD:{YY}:{DEPT}`):** Default `{COLLEGE}{YY}{DEPT}{SEQ:3}` (e.g. `1NT24CSE001` or `1NT23CS042`)
- **Faculty (`FAC:{DEPT}`):** Default `NIT-{DEPT}-F-{SEQ:3}` (e.g. `NIT-CSE-F-001`)
- **HOD (`HOD:{DEPT}`):** Default `NIT-{DEPT}-H-{SEQ:3}` (e.g. `NIT-CSE-H-001`)

---

## 5. Credential Lifecycle, Bulk CSV & Security Controls

- **Temporary Password Generation:** 12+ character CSPRNG (`crypto.randomInt`) excluding visually ambiguous `0/O/1/I/l`.
- **Storage:** Hashed with `bcryptjs` (cost factor 12). Plaintext temporary passwords are returned **once** in the HTTP creation/reset response for display in `<CredentialSlipModal>`, never stored in DB or written to logs.
- **Bulk CSV Import (`/api/onboarding/bulk`):**
  - Enforces `.csv` extension/MIME, 512 KB max size, 200 rows max per batch.
  - `?mode=preview` executes dry-run schema, duplicate email/phone, and scope validation row-by-row.
  - `?mode=commit` provisions valid rows atomically and returns one-time credentials downloaded as formula-injection-safe CSV (`= + - @` prefixed with `'`) or printed via slip view.
- **Two-Step Portal Access (`Select Portal` → `Login Form`):**
  - The landing screen presents all 5 role portals (`Student`, `Faculty`, `HOD`, `Administration`, `IT Infrastructure Console`) cleanly without dummy names.
  - Clicking any portal opens its dedicated Sign-In form (`Login ID or Email` + `Password`) and validates role membership for that portal.
  - **Setup Mode (`SystemSettings.requireAuth = false`):** Active initially so Administration can enter via Direct Entry (`POST /api/auth/direct-entry`) to create departments, academic years, sections, and generate initial HOD/Faculty/Student credentials immediately. Once initial users are onboarded, click **Enforce Regular Authentication** on the Administration Dashboard or toggle it in **Settings → ID Formats & Policy** (`requireAuth = true`) to disable Direct Entry permanently across all portals and APIs.
- **Authentication & Sessions:**
  - `httpOnly`, `sameSite=lax`, `secure` (in production) HMAC-SHA256 JWT (`csex_session`) linked to MongoDB `Session` + `User.tokenVersion`.
  - Password change, admin reset, credential regeneration, or deactivation increments `tokenVersion` and revokes active `Session` documents immediately.
  - Brute-force lockout (`maxLoginAttempts`, `lockoutMinutes`) and IP sliding-window throttling (`429`) with generic login errors preventing account enumeration.
  - Origin host check (`verifyCsrfOrigin`) on state-changing requests and HTTP security headers in `src/middleware.ts`.
