"use client";

import { AlertTriangle, ArrowUpRight, CheckCircle2, Sparkles, X } from "lucide-react";
import type { Card, Column } from "@/lib/board";

export function ExecutiveBriefing({ columns, onClose }: { columns: Column[]; onClose: () => void }) {
  const tasks = columns.flatMap((column) => column.cards.map((card) => ({ card, stage: column.title })));
  const priorities = tasks.filter(({ card }) => card.priority === "high").sort((a, b) => (a.card.dueDate || "9999").localeCompare(b.card.dueDate || "9999")).slice(0, 4);
  const bottlenecks = tasks.filter(({ stage }) => /in progress|in review/i.test(stage));
  const completed = columns.find((column) => /done/i.test(column.title))?.cards.length ?? 0;
  const completion = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const momentum = completion >= 70 ? "Strong delivery momentum" : completion >= 35 ? "Steady progress" : "Early execution phase";
  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="briefing-title" className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0b0c16]/95 p-5 text-slate-100 shadow-2xl shadow-black/50 sm:p-7">
      <header className="flex items-start justify-between gap-4"><div><span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300"><Sparkles className="h-3.5 w-3.5"/>Executive intelligence</span><h2 id="briefing-title" className="mt-2 text-2xl font-bold tracking-tight">AI Daily Briefing</h2><p className="mt-1 text-xs text-slate-400">A quick read of the work on this board.</p></div><button type="button" onClick={onClose} aria-label="Close briefing" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-4 w-4"/></button></header>
      <div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3"><span className="text-[10px] uppercase tracking-wider text-slate-500">Completion</span><p className="mt-1 text-xl font-bold text-cyan-200">{completion}%</p></div><div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3"><span className="text-[10px] uppercase tracking-wider text-slate-500">Momentum</span><p className="mt-1 text-sm font-semibold text-emerald-200">{momentum}</p></div><div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3"><span className="text-[10px] uppercase tracking-wider text-slate-500">Active flow</span><p className="mt-1 text-xl font-bold text-violet-200">{bottlenecks.length} <span className="text-xs font-medium text-slate-400">tasks</span></p></div></div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2"><BriefingList title="Prioritize first" icon={<ArrowUpRight className="h-4 w-4 text-rose-300"/>} empty="No high-priority tasks. Good time to make progress on strategic work." items={priorities.map(({ card, stage }) => ({ card, meta: `${stage} · ${card.assignee}` }))}/><BriefingList title="Review the flow" icon={<AlertTriangle className="h-4 w-4 text-amber-300"/>} empty="No tasks are currently in progress or review." items={bottlenecks.map(({ card, stage }) => ({ card, meta: `${stage} · ${card.assignee}` })).slice(0, 5)}/></div>
      <p className="mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-4 text-[11px] text-slate-400"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-300"/>Briefing is generated from the current board data.</p>
    </section>
  </div>;
}

function BriefingList({ title, icon, empty, items }: { title: string; icon: React.ReactNode; empty: string; items: { card: Card; meta: string }[] }) {
  return <section><h3 className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-200">{icon}{title}</h3>{items.length ? <ul className="space-y-2">{items.map(({ card, meta }) => <li key={card.id} className="rounded-xl border border-white/[0.06] bg-black/15 px-3 py-2"><p className="text-xs font-semibold text-slate-200">{card.title}</p><p className="mt-1 text-[10px] text-slate-500">{meta}{card.dueDate ? ` · Due ${card.dueDate}` : ""}</p></li>)}</ul> : <p className="rounded-xl border border-white/[0.06] bg-black/15 p-3 text-[11px] leading-5 text-slate-500">{empty}</p>}</section>;
}
