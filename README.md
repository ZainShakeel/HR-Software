# NexHR

A complete, multi-tenant HRMS for small and mid-sized companies: core HR, attendance, leave, payroll (Pakistan tax, EOBI, PF),
recruitment, onboarding/offboarding, performance, loans, expenses, assets, documents, helpdesk, reports and automation.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and Prisma on PostgreSQL.

## Run it locally

Requirements: Node.js 20+. No Docker and no database install needed — a local PostgreSQL is started for you.

```bash
npm install
npm run dev
```

The first run creates the database in `.data/`, applies the schema and loads demo data. Open http://localhost:3000.

| Role | E-mail | Password |
|---|---|---|
| Company owner | owner@nexhr.demo | Demo@1234 |
| HR admin | hr@nexhr.demo | Demo@1234 |
| Manager | manager@nexhr.demo | Demo@1234 |
| Employee | employee@nexhr.demo | Demo@1234 |
| Platform (super) admin | admin@nexhr.app | Admin@1234 |

Useful scripts: `npm run db:reset` (wipe and reseed), `npm run db:seed`, `npm run db:studio`, `npm run typecheck`, `npm run build`.

## Modules

| Area | What it does |
|---|---|
| People | Employee directory, profiles, documents, job history, org chart, CSV import/export, departments, designations, branches |
| Attendance | Web check-in/out with geofencing, shifts, holidays, late / half-day / overtime rules, corrections, daily log, monthly sheet |
| Leave | Leave types and policies, balances, accrual and carry-forward, approvals, team calendar |
| Payroll | Salary structures, one-click monthly payroll, income tax slabs, EOBI, PF, loan recovery, adjustments, payslips, bank sheet |
| Loans & expenses | Loan / advance requests with instalments, expense claims with receipts, reimbursement through payroll |
| Recruitment | Job openings, public careers page, candidate pipeline, interviews, offers, one-click hire |
| Onboarding / offboarding | Checklist templates, task tracking, resignations, final settlement |
| Performance | Goals, review cycles, self and manager assessments |
| Workplace | Assets, company documents and policy acknowledgements, letter generation, helpdesk tickets, announcements |
| Insights | Role-aware dashboard, reports with CSV export, audit log |
| Platform | Super-admin console for companies, plans and subscriptions; public marketing site and sign-up |

## Automation

Jobs live in `lib/automation/jobs/` (attendance closing, absence and missed check-in reminders, leave accrual and year rollover,
automatic draft payroll, probation / contract / document expiry reminders, review reminders, subscription expiry).

- While the server is running, an in-process scheduler runs them (`ENABLE_SCHEDULER=1`, the default).
- On serverless hosting set `ENABLE_SCHEDULER=0` and call `GET /api/cron/all` with `Authorization: Bearer $CRON_SECRET`
  from a scheduler (`vercel.json` already declares a daily Vercel Cron).
- Admins can see every job, its history and a "Run now" button under Settings → Automation.

## Deploying

The app is a normal Node server with a PostgreSQL database (uploaded files are stored in the database, so no disk is needed).

**Railway (configured in `railway.json`)**

1. New project → Deploy from GitHub repo → pick this repository.
2. Add a PostgreSQL database to the same project.
3. On the app service set these variables:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `SESSION_SECRET` and `CRON_SECRET` = long random strings
   - `APP_URL` = the public address, e.g. `https://your-app.up.railway.app`
   - `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` (10+ characters) for the first deploy only
   - optional: `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_EMAIL`, `SIGNUP_WEBHOOK_URL`
4. Deploy. The start command `npm run start:prod` first runs `scripts/release.mjs`, which applies the schema, creates the
   default plans on an empty database and creates the super admin if none exists. It never adds demo data.
5. Health check: `GET /api/health`.

**Any other Node host:** set the same variables, then `npm ci && npm run build && npm run start:prod`.

**Your own domain and company subdomains:** point `yourdomain.com` and `*.yourdomain.com` at the app (for example through
Cloudflare DNS), add both as custom domains on the host, then set `ROOT_DOMAIN=yourdomain.com` and
`APP_URL=https://yourdomain.com`.

Never commit `.env` files or put secrets in config files. The demo seed (`npm run db:seed`) is for local use only: it
creates accounts with published passwords.

## Notes

- Uploaded files are stored in the database (5 MB each), so the app runs on any host without extra storage.
- Without `RESEND_API_KEY`, e-mails are written to the e-mail log (Settings → Automation) instead of being sent.
- The seeded income-tax slabs are the FY 2025-26 salaried slabs; review them under Settings → Payroll & tax each budget.
- Engineering conventions for contributors are in `AGENTS.md`.

## Company subdomains

Set `ROOT_DOMAIN` (for example `nexhr.com`) and every company gets its own address, `<workspace-address>.nexhr.com`:

- The address is chosen at sign-up or by a super admin (Platform → Companies → New company / Change address).
- `acme.nexhr.com` opens that company's branded sign-in page; only that company's people can sign in there.
- Signing in on the main site sends the user on to their company's address.
- `acme.nexhr.com/careers` is the company's public job board.
- Locally use `ROOT_DOMAIN=localhost:3000` and open `http://acme.localhost:3000`.

In production this needs a wildcard DNS record (`*.nexhr.com`) pointing at the app and a wildcard domain on the host
(on Vercel: add `*.nexhr.com` to the project). Leave `ROOT_DOMAIN` empty to keep everything on one address.
