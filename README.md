# Driving School ERP, standalone on Cloudflare

One school per deployment. A single Worker serves the screens and the API.

| Part | Used for |
|---|---|
| Workers + static assets | API and React app |
| D1 | All records |
| R2 (private) | Student documents, nightly backups |
| Cron Trigger (08:00 IST) | Reminders and backup |

**Plan:** use Workers Paid. The Free plan allows 10 ms CPU per request, which password hashing is likely to exceed.

## Deploy
Needs Node.js 22+ and a Cloudflare account with R2 enabled.
```bash
npm ci && npm ci --prefix web
npx wrangler login
npx wrangler d1 create driving-erp            # copy database_id into wrangler.jsonc
npx wrangler r2 bucket create driving-erp-files
npm run db:remote
npm run deploy
npx wrangler secret put SETUP_KEY             # choose a long random value
```
Open the URL printed by `deploy`, enter the setup key and create the owner account.
For your own domain: Workers & Pages → your Worker → Settings → Domains & Routes.
Keep the R2 bucket private (no public access).

## Run locally
```bash
echo "SETUP_KEY=local-setup-key" > .dev.vars
npm run db:local && npm run dev               # http://localhost:8787
npm test                                      # second terminal, needs a fresh database
```

## Restore a backup
Backups are in R2 under `backups/YYYY-MM-DD.json`. They hold personal data and password hashes, so keep downloads safe.
Restore into a **new, empty** D1 database (set its id in `wrangler.jsonc`):
```bash
npx wrangler r2 object get driving-erp-files/backups/DATE.json --remote --file backup.json
npm run db:remote
node scripts/restore.mjs backup.json > restore.sql
npx wrangler d1 execute driving-erp --remote --file restore.sql
```
Backups do not include the uploaded document files themselves, which stay in the bucket.

## Not built yet
Student and instructor portals, attendance, automatic WhatsApp/SMS/email, online payments,
PDF receipts, expenses, refunds, CRM, reports, Malayalam, password reset/change, audit log, multiple branches.
