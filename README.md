# Cadence Frontend

Next.js application for the Cadence Kanban board.

## Supabase setup

1. Copy `.env.example` to `.env.local` and set the project URL and publishable key from the Supabase project API settings.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Supabase Authentication URL settings, set the local site URL to `http://localhost:3000` and add the local and deployed callback URLs to the redirect allow list.
4. Enable email/password sign-in. New accounts may need to confirm their email before signing in.
5. Restart the dev server. Each account gets its own board; the starter cards are added to a newly created board.

Never place a database password or service-role key in a `NEXT_PUBLIC_` variable or browser code. The app uses the Supabase publishable key with authenticated requests and RLS.

## Commands

```bash
npm run dev
npm test
npm run test:e2e
npm run build
```
