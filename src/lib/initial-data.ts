import type { Column } from "./board";

export const INITIAL_COLUMNS: Column[] = [
  {
    id: "col-backlog",
    title: "Backlog",
    accent: "slate",
    cards: [
      {
        id: "card-1",
        title: "Audit SSO token refresh window",
        details:
          "Review OAuth session lifetime defaults and document edge cases for mobile web clients.",
        assignee: "Elena Vance",
        priority: "medium",
        dueDate: "2026-12-18",
      },
      {
        id: "card-2",
        title: "Define telemetry schema v2",
        details:
          "Standardize event names for workspace latency and client-side render timings.",
        assignee: "Marcus Chen",
        priority: "low",
        dueDate: "2026-12-22",
      },
      {
        id: "card-3",
        title: "Benchmark Postgres read replicas",
        details:
          "Measure p95 query latency under peak morning traffic across two regional replicas.",
        assignee: "David Ross",
        priority: "high",
        dueDate: "2026-12-14",
      },
    ],
  },
  {
    id: "col-todo",
    title: "To Do",
    accent: "indigo",
    cards: [
      {
        id: "card-4",
        title: "Design keyboard shortcut cheat sheet",
        details:
          "Create a compact reference layout for navigation and quick card creation.",
        assignee: "Sofia Reyes",
        priority: "low",
        dueDate: "2026-12-19",
      },
      {
        id: "card-5",
        title: "Implement webhook signature check",
        details:
          "Verify HMAC SHA-256 headers on incoming billing events with constant-time comparison.",
        assignee: "Priya Nair",
        priority: "high",
        dueDate: "2026-12-12",
      },
    ],
  },
  {
    id: "col-progress",
    title: "In Progress",
    accent: "amber",
    cards: [
      {
        id: "card-6",
        title: "Refine responsive board spacing",
        details:
          "Tighten column gutters and card padding so five columns stay legible at 1280px.",
        assignee: "Sofia Reyes",
        priority: "medium",
        dueDate: "2026-12-11",
      },
      {
        id: "card-7",
        title: "Migrate invoice PDF worker",
        details:
          "Move synchronous rendering into a queued background job with retry backoff.",
        assignee: "Marcus Chen",
        priority: "high",
        dueDate: "2026-12-10",
      },
    ],
  },
  {
    id: "col-review",
    title: "In Review",
    accent: "indigo",
    cards: [
      {
        id: "card-8",
        title: "Harden rate limiter thresholds",
        details:
          "Tune burst allowances for authenticated API keys and add structured 429 headers.",
        assignee: "David Ross",
        priority: "high",
        dueDate: "2026-12-09",
      },
      {
        id: "card-9",
        title: "Accessibility pass on modal focus",
        details:
          "Ensure focus trapping and Escape key dismissal restore focus to the trigger control.",
        assignee: "Elena Vance",
        priority: "medium",
        dueDate: "2026-12-15",
      },
    ],
  },
  {
    id: "col-done",
    title: "Done",
    accent: "teal",
    cards: [
      {
        id: "card-10",
        title: "Establish release checklist",
        details:
          "Finalize pre-deployment smoke checks for core API routes and static assets.",
        assignee: "Priya Nair",
        priority: "low",
        dueDate: "2026-12-06",
      },
      {
        id: "card-11",
        title: "Upgrade design token contrast",
        details:
          "Verify WCAG AA contrast ratios across both Day and Night surface palettes.",
        assignee: "Sofia Reyes",
        priority: "medium",
        dueDate: "2026-12-07",
      },
    ],
  },
];
