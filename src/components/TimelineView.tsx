"use client";

import { CalendarDays, CircleCheck, Clock3 } from "lucide-react";
import type { Card, Column } from "@/lib/board";

type TimelineEntry = { card: Card; stage: string };

export function TimelineView({ columns, onOpenCard }: { columns: Column[]; onOpenCard: (card: Card) => void }) {
  const dated = new Map<string, TimelineEntry[]>();
  const undated: TimelineEntry[] = [];
  columns.forEach((column) => column.cards.forEach((card) => {
    const entry = { card, stage: column.title };
    if (!card.dueDate) undated.push(entry);
    else dated.set(card.dueDate, [...(dated.get(card.dueDate) ?? []), entry]);
  }));
  const dates = [...dated.keys()].sort();
  return <section aria-label="Task timeline" className="space-y-6">
    <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-500 dark:text-cyan-300">Schedule view</p><h2 className="mt-1 text-xl font-bold tracking-tight">Task timeline</h2></div><span className="text-xs text-slate-500">{dates.length} due-date groups</span></div>
    {dates.length === 0 && undated.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-white/10">No tasks to display yet.</div> : <div className="relative space-y-5 before:absolute before:bottom-3 before:left-[7px] before:top-3 before:w-px before:bg-gradient-to-b before:from-cyan-400/50 before:via-violet-400/25 before:to-transparent">
      {dates.map((date) => <TimelineGroup key={date} title={new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} entries={dated.get(date) ?? []} onOpenCard={onOpenCard} />)}
      {undated.length > 0 && <TimelineGroup title="No due date" entries={undated} onOpenCard={onOpenCard} />}
    </div>}
  </section>;
}

function TimelineGroup({ title, entries, onOpenCard }: { title: string; entries: TimelineEntry[]; onOpenCard: (card: Card) => void }) {
  return <div className="relative pl-7"><span className="absolute left-0 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-cyan-300/40 bg-[#080a12] text-cyan-300"><CalendarDays className="h-2.5 w-2.5"/></span><h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{entries.map(({ card, stage }) => <button key={card.id} type="button" onClick={() => onOpenCard(card)} className="group rounded-xl border border-slate-200/80 bg-white/70 p-3 text-left transition hover:-translate-y-0.5 hover:border-indigo-300 dark:border-white/[0.08] dark:bg-white/[0.035] dark:hover:border-cyan-300/30"><span className="flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{card.title}</span><span className="shrink-0 text-[9px] font-bold uppercase tracking-wider text-slate-400">{card.priority}</span></span><span className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500"><Clock3 className="h-3 w-3"/>{stage}<span className="mx-0.5">·</span>{card.assignee}</span>{card.subtasks?.length ? <span className="mt-2 flex items-center gap-1 text-[10px] text-emerald-500"><CircleCheck className="h-3 w-3"/>{card.subtasks.filter((task) => task.completed).length}/{card.subtasks.length} subtasks</span> : null}</button>)}</div></div>;
}
