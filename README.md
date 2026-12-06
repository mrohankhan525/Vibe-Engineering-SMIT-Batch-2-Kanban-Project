# Cadence — Executive Kanban & Productivity Workspace

Cadence is a polished workspace for planning software projects, tracking delivery, and protecting focus time.

**Live demo:** [vibe-engineering-smit-batch-2-kanba-pink.vercel.app](https://vibe-engineering-smit-batch-2-kanba-pink.vercel.app)

## Features

- **Five-stage drag-and-drop Kanban board** with editable columns and task details, owners, priorities, and due dates.
- **AI Project Builder** that turns a project goal or template into a structured set of tasks.
- **Executive Analytics Dashboard** with stage, priority, team workload, and completion views.
- **Instant Guest Demo Mode** to explore and edit a sample workspace without signing up.
- **Command Palette** with quick actions, opened with `Ctrl+K` (or `⌘+K` on Mac).
- **25-minute Pomodoro focus timer** with start, pause, and reset controls.
- **Ambient Focus Audio** generated in the browser with the Web Audio API.
- **Confetti celebrations** when tasks move to Done.
- **Day and Night glassmorphism themes** with responsive layouts.
- **Supabase authentication and PostgreSQL storage** for personal boards.

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- Vercel

## Run locally

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

For cloud authentication and storage, configure the Supabase environment variables and run the SQL setup in `frontend/supabase/schema.sql`. See `frontend/README.md` for setup details.

---

**Built by Rohan Khan — SMIT Batch 2 (Vibe Engineering)**
