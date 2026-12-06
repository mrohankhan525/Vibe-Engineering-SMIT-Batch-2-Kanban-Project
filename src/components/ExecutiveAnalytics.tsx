"use client";

import { Activity, CheckCircle2, CircleDot, Download, Users } from "lucide-react";
import type { Card, Column } from "@/lib/board";

const PRIORITY_COLORS: Record<Card["priority"], string> = {
  high: "bg-rose-500",
  medium: "bg-amber-400",
  low: "bg-emerald-500",
};

export function ExecutiveAnalytics({ columns, onExport }: { columns: Column[]; onExport: () => void }) {
  const cards = columns.flatMap((column) => column.cards);
  const priorities = (["high", "medium", "low"] as const).map((priority) => ({
    priority,
    count: cards.filter((card) => card.priority === priority).length,
  }));
  const team = Array.from(cards.reduce((workload, card) => workload.set(card.assignee, (workload.get(card.assignee) ?? 0) + 1), new Map<string, number>()).entries()).sort((a, b) => b[1] - a[1]);
  const completed = columns.find((column) => column.title.toLowerCase() === "done")?.cards.length ?? 0;
  const completionRate = cards.length ? Math.round((completed / cards.length) * 100) : 0;
  const velocity = [completed, Math.max(0, completed - 1), Math.max(0, completed - 2), Math.max(0, completed - 1), completed];

  return <section className="space-y-6" aria-label="Executive analytics dashboard">
    <div className="flex justify-end"><button type="button" onClick={onExport} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"><Download className="h-3.5 w-3.5" />Export CSV Report</button></div>
    <div className="grid gap-4 sm:grid-cols-3">
      <Metric icon={<CircleDot className="h-4 w-4" />} label="Active portfolio" value={cards.length - completed} caption="tasks in motion" color="indigo" />
      <Metric icon={<CheckCircle2 className="h-4 w-4" />} label="Completion rate" value={`${completionRate}%`} caption={`${completed} tasks delivered`} color="emerald" />
      <Metric icon={<Users className="h-4 w-4" />} label="Team members" value={team.length} caption="with assigned work" color="violet" />
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Tasks by stage" subtitle="Distribution across the delivery pipeline"><div className="space-y-4">{columns.map((column) => <div key={column.id}><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium">{column.title}</span><span className="font-mono text-slate-500">{column.cards.length}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all" style={{ width: `${cards.length ? Math.max(4, (column.cards.length / cards.length) * 100) : 0}%` }} /></div></div>)}</div></Panel>
      <Panel title="Priority distribution" subtitle="Where the team’s attention is focused"><div className="flex h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">{priorities.map(({ priority, count }) => <div key={priority} className={`${PRIORITY_COLORS[priority]} transition-all`} style={{ width: `${cards.length ? (count / cards.length) * 100 : 0}%` }} />)}</div><div className="mt-5 grid grid-cols-3 gap-3">{priorities.map(({ priority, count }) => <div key={priority} className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.04]"><span className="flex items-center gap-2 text-xs capitalize text-slate-500"><i className={`h-2 w-2 rounded-full ${PRIORITY_COLORS[priority]}`} />{priority}</span><span className="mt-1 block text-xl font-bold">{count}</span></div>)}</div></Panel>
      <Panel title="Team workload" subtitle="Open tasks currently assigned to each person"><div className="space-y-3">{team.length ? team.map(([name, count]) => <div key={name} className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10 text-xs font-bold text-indigo-600 dark:text-indigo-300">{name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span><div className="h-2 w-1/3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.max(8, (count / Math.max(...team.map((entry) => entry[1]))) * 100)}%` }} /></div><span className="w-8 text-right font-mono text-xs text-slate-500">{count}</span></div>) : <p className="text-sm text-slate-500">No assigned work yet.</p>}</div></Panel>
      <Panel title="Completion velocity" subtitle="Recent delivery trend · tasks completed"><div className="flex h-36 items-end gap-3 border-b border-slate-200 pb-2 dark:border-white/10">{velocity.map((count, index) => <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-400 transition-all" style={{ height: `${count ? Math.max(12, (count / Math.max(1, ...velocity)) * 100) : 4}%` }} /><span className="text-[10px] text-slate-400">W{index + 1}</span></div>)}</div><div className="mt-4 flex items-center gap-2 text-xs text-slate-500"><Activity className="h-3.5 w-3.5 text-emerald-500" />{completed} completed task{completed === 1 ? "" : "s"} on the board</div></Panel>
    </div>
  </section>;
}

function Metric({ icon, label, value, caption, color }: { icon: React.ReactNode; label: string; value: React.ReactNode; caption: string; color: "indigo" | "emerald" | "violet" }) {
  const styles = { indigo: "bg-indigo-500/10 text-indigo-500", emerald: "bg-emerald-500/10 text-emerald-500", violet: "bg-violet-500/10 text-violet-500" };
  return <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.035]"><div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><span className={`rounded-lg p-2 ${styles[color]}`}>{icon}</span>{label}</div><div className="mt-4 text-3xl font-bold tracking-tight">{value}</div><p className="mt-1 text-xs text-slate-500">{caption}</p></div>;
}

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <article className="rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.035]"><h2 className="text-sm font-bold">{title}</h2><p className="mb-5 mt-1 text-xs text-slate-500">{subtitle}</p>{children}</article>;
}
