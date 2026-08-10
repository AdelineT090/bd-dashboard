# BD Dashboard

Business development tracking: accounts by practice area, an activity log with follow-up status, a weekly to-do list, AI-researched recommended accounts, and a contact list of accounts that had a meeting but haven't converted yet.

## Stack

Next.js 14 (App Router) + TypeScript + Tailwind + Supabase (auth + Postgres) + `recharts` for the summary chart. The "Recommended Accounts" research button calls the Anthropic API with its web-search tool.

## Setup

1. **Install dependencies**
   ```
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com), then in the SQL editor run the migration in `supabase/migrations/001_create_bd_tables.sql`.

3. **Create yourself a login user** — in the Supabase dashboard, go to Authentication → Users → Add user, and set an email/password. This app is single-user; that's the account you'll sign in with.

4. **Copy `.env.example` to `.env.local`** and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from Supabase → Settings → API
   - `ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com/settings/keys), used server-side only by `/api/research`

5. **Run it**
   ```
   npm run dev
   ```
   Visit `http://localhost:3000`, sign in, and go.

## Pages

- `/` — Summary: account counts by practice area
- `/activities` — full BD activity log, filterable, with follow-up/overdue status
- `/todo` — accounts needing follow-up this week (7+ days overdue is flagged)
- `/recommended` — manage research topics, run AI web-search research, review and promote candidates
- `/contacts` — accounts that had a meeting but no opportunity yet

## Deploying

Deploy to Vercel and add the same three env vars in Project Settings → Environment Variables.
