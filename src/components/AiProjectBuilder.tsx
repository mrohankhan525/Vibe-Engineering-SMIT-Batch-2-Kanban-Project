"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import type { Column } from "@/lib/board";

const templates = ["Launch E-Commerce Store", "Mobile App MVP", "SaaS Product Launch"];
const owners = ["Maya Chen", "Jordan Lee", "Avery Patel", "Sam Rivera"];

export function AiProjectBuilder({ onClose, onBuild }: { onClose: () => void; onBuild: (columns: Column[]) => void }) {
  const [goal, setGoal] = useState("");
  const [built, setBuilt] = useState(false);

  const generate = (projectGoal: string) => {
    const project = projectGoal.trim() || "Product Launch";
    const today = new Date();
    const tasks = [
      ["Define product scope", `Set the outcomes, audience, and success measures for ${project}.`, "high", 2],
      ["Map the customer journey", "Outline the key user paths and identify friction points.", "medium", 5],
      ["Create delivery milestones", "Break the launch into clear, reviewable weekly milestones.", "medium", 8],
      ["Build the core experience", `Implement the first usable ${project} workflow.`, "high", 12],
      ["Prepare launch content", "Draft product copy, onboarding guidance, and release notes.", "low", 14],
      ["Run quality and accessibility pass", "Check core flows across screen sizes and keyboard navigation.", "high", 17],
      ["Review launch readiness", "Confirm analytics, support notes, and rollout checklist.", "medium", 20],
      ["Publish launch update", `Share the ${project} release and collect early feedback.`, "low", 22],
    ] as const;
    const groups = [[0, 1], [2, 3], [4, 5], [6], [7]];
    const dueDate = (days: number) => { const date = new Date(today); date.setDate(date.getDate() + days); return date.toISOString().slice(0, 10); };
    onBuild(groups.map((indices, columnIndex) => ({
      id: `generated-column-${columnIndex}`,
      title: ["Backlog", "To Do", "In Progress", "In Review", "Done"][columnIndex],
      accent: ["slate", "indigo", "amber", "indigo", "teal"][columnIndex] as Column["accent"],
      cards: indices.map((taskIndex) => {
        const [title, details, priority, day] = tasks[taskIndex];
        return { id: `generated-${crypto.randomUUID()}`, title, details, priority, assignee: owners[taskIndex % owners.length], dueDate: dueDate(day) };
      }),
    })));
    setBuilt(true);
  };

  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="builder-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900">
      <header className="flex items-start justify-between border-b border-slate-200 p-6 dark:border-white/10"><div><span className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-600 dark:text-violet-300"><Sparkles className="h-3.5 w-3.5" /> PROJECT STUDIO</span><h2 id="builder-title" className="mt-3 text-xl font-bold">AI Project Builder</h2><p className="mt-1 text-sm text-slate-500">Turn a goal into a structured delivery plan.</p></div><button type="button" aria-label="Close project builder" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"><X className="h-4 w-4" /></button></header>
      <div className="space-y-5 p-6"><label className="block text-sm font-semibold">What are you building?<textarea autoFocus rows={3} value={goal} onChange={(event) => { setGoal(event.target.value); setBuilt(false); }} placeholder="e.g. Launch an e-commerce store for handmade goods" className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-slate-950" /></label><div><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Start from a template</p><div className="flex flex-wrap gap-2">{templates.map((template) => <button key={template} type="button" onClick={() => { setGoal(template); setBuilt(false); }} className="rounded-full border border-slate-200 px-3 py-2 text-xs font-medium hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:hover:text-violet-300">{template}</button>)}</div></div>{built && <p role="status" className="text-sm font-medium text-emerald-600">Your 8-task plan is ready on the board.</p>}<button type="button" onClick={() => generate(goal)} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5">Generate project plan</button></div>
    </section>
  </div>;
}
