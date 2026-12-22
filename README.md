# CSE Nexus — Institutional Academic & HRMS Platform

Production-ready Next.js + MongoDB Atlas + Prisma academic and HRMS portal with hierarchical user onboarding, atomic credential generation, and role-isolated portals (`Administration`, `HOD`, `Faculty`, `Student`, `IT`).

## Environment Setup

Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI, signing secret, and bootstrap administrator credentials:

```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL` / `MONGODB_URI`: MongoDB Atlas connection string
- `AUTH_SECRET`: 32+ byte random string used to sign `httpOnly` session JWTs
- `ADMIN_ID`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD`: First Administration account provisioned by the seed script (minimum 10 characters; forced password rotation on first login)

Optional email delivery:
- `RESEND_API_KEY`, `SMTP_FROM`: Enables opt-in credential dispatch and time-limited self-service password reset links. If omitted, onboarding provides one-time printable/CSV credential slips.

## Database & Bootstrap Commands

```bash
npm install
npx prisma db push          # Sync MongoDB schema & indexes
npm run db:seed             # Seed SystemSettings + initial Bootstrap Administration account
npm run db:reset-clean      # Reset all collections cleanly back to Bootstrap Admin only
```

## Development, Testing & Production Build

```bash
npm run dev                 # Start local Next.js dev server at http://localhost:3000
npm test                    # Run Vitest unit & security checks
npm run build               # Generate Prisma client and build Next.js app
```

See [ONBOARDING.md](./ONBOARDING.md) for the role permission matrix, ID format templates, and bulk CSV import specification, and [DUMMY_DATA_REMOVAL.md](./DUMMY_DATA_REMOVAL.md) for the mock-data audit record.
