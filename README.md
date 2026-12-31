# Money Manager

Family expense tracking app. Next.js 16 + Tailwind + Drizzle + Neon Postgres + Better Auth.
Installable as a PWA on your phone (open the site → "Add to Home Screen").

## One-time setup

### 1. Neon (database)

1. Create a project at <https://neon.tech> (free tier is fine).
2. Copy the **pooled** connection string into `.env.local` as `DATABASE_URL`.
3. Create the tables:

   ```bash
   npm run db:push
   ```

### 2. Google OAuth (sign-in)

1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client ID** (type: Web application).
2. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<your-vercel-domain>/api/auth/callback/google` (add later)
3. Put `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into `.env.local`.
4. Set `ALLOWED_EMAILS` to the Google accounts that may sign in (comma-separated —
   everyone on this list shares the same data space).

### 3. Import the old data

```bash
npm run import:backup            # reads backups/MyFinance.db

# Import another family member's backup into their own account:
npx tsx scripts/import-backup.ts backups/ljubica/MyFinance.db --account-name "Ljubica"
```

Imports accounts, categories, and transactions from My Finances backups.
Safe to re-run — `legacyUid` + category name matching prevent duplicates.

### 4. Run

```bash
npm run dev    # http://localhost:3000
```

## Deploy to Vercel

1. Push this repo to GitHub, then "Import Project" in Vercel.
2. Add the same env vars in Vercel → Settings → Environment Variables:
   `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (= your https domain),
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ALLOWED_EMAILS`.
3. Add the production redirect URI to the Google OAuth client.
4. Deploy. On the phone, open the URL → browser menu → "Add to Home Screen".

## Useful commands

| Command | What it does |
|---|---|
| `npm run db:push` | Push schema to Neon (dev) |
| `npm run db:generate` | Generate versioned SQL migrations in `drizzle/` |
| `npm run db:migrate` | Apply generated migrations |
| `npm run import:backup` | Import `backups/MyFinance.db` |
| `npm run icons` | Regenerate PWA icons |
| `npm run lint` / `npm run build` | Lint / production build |

## Notes

- Amounts are stored as integer minor units (cents/para).
- `backups/` is gitignored — it contains private financial data.
- Transfers and recurring reminders from the old app are not imported yet.
