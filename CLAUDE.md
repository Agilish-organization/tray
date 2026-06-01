# Tray

Commission tracker for restaurants & ghost kitchens — know exactly how much you're paying DoorDash, UberEats, and every delivery platform.

## What it does

- Landing page at `/` with email waitlist signup (demand smoke-test)
- Admin dashboard at `/admin` showing total views, signups, and conversion rate
- Every page hit is recorded in `page_views`; every signup goes in `email_signups`
- Migrations run automatically on `server.js` start (via `_migrations` table)

## Running locally

```bash
cp .env.example .env   # fill in DATABASE_URL
npm install
npm start              # http://localhost:3000
```

## Architecture

| File | Purpose |
|------|---------|
| `server.js` | Entry point — loads env, runs migrations, mounts routes |
| `routes/landing.js` | Landing page GET `/` + POST `/signup` |
| `routes/admin.js` | Admin dashboard GET `/admin` |
| `db/index.js` | **Only place** that calls `new Pool()` |
| `db/signups.js` | All SQL for `email_signups` table |
| `db/pageviews.js` | All SQL for `page_views` table |
| `migrations/*.sql` | All DDL — never write DDL in runtime files |
| `public/styles.css` | Shared design tokens — one accent, no inline style chaos |

## Conventions

- Entry files capped at 300 lines
- Inline comments explain WHY, not what the code is doing
- POST forms always redirect (PRG pattern) — no raw JSON to the browser
- DB unavailability is non-fatal — landing page renders even without a DB
- Add new platforms by extending `email_signups.source` values

## Env vars

| Var | Required | Description |
|-----|----------|-------------|
| `DATABASE_URL` | Yes (prod) | Postgres connection string |
| `PORT` | No | Defaults to 3000 |
