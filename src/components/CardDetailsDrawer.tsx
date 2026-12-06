"use client";

import { useEffect, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import type { Card, Subtask } from "@/lib/board";

export function CardDetailsDrawer({ card, onClose, onUpdate }: { card: Card; onClose: () => void; onUpdate: (subtasks: Subtask[]) => void }) {
  const [title, setTitle] = useState("");
  const subtasks = card.subtasks ?? [];
  const completed = subtasks.filter((subtask) => subtask.completed).length;
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const addSubtask = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    onUpdate([...subtasks, { id: crypto.randomUUID(), title: cleanTitle, completed: false }]);
    setTitle("");
  };

  return <div className="fixed inset-0 z-[85] bg-slate-950/35 backdrop-blur-[2px]" onClick={onClose}>
    <aside role="dialog" aria-modal="true" aria-labelledby="details-title" onClick={(event) => event.stopPropagation()} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-950">
      <header className="flex items-start justify-between border-b border-slate-200 p-6 dark:border-white/10"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-500">Task details</p><h2 id="details-title" className="mt-2 text-xl font-bold">{card.title}</h2></div><button type="button" aria-label="Close task details" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"><X className="h-4 w-4" /></button></header>
      <div className="flex-1 space-y-7 overflow-y-auto p-6"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</p><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">{card.details || "No description added."}</p></div>
        <section aria-label="Subtasks"><div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-bold">Checklist</h3><p className="mt-0.5 text-xs text-slate-500">{completed} of {subtasks.length} complete</p></div><span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">{subtasks.length ? Math.round((completed / subtasks.length) * 100) : 0}%</span></div><div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all" style={{ width: `${subtasks.length ? (completed / subtasks.length) * 100 : 0}%` }} /></div><div className="space-y-2">{subtasks.map((subtask) => <label key={subtask.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200/70 p-3 text-sm dark:border-white/[0.08]"><input type="checkbox" checked={subtask.completed} onChange={(event) => onUpdate(subtasks.map((item) => item.id === subtask.id ? { ...item, completed: event.target.checked } : item))} className="h-4 w-4 accent-indigo-600" /><span className={subtask.completed ? "flex-1 text-slate-400 line-through" : "flex-1"}>{subtask.title}</span>{subtask.completed && <Check className="h-4 w-4 text-emerald-500" />}</label>)}</div><form onSubmit={addSubtask} className="mt-3 flex gap-2"><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a checklist item" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-white/[0.04]" /><button aria-label="Add subtask" className="rounded-xl bg-indigo-600 px-3 text-white hover:bg-indigo-500"><Plus className="h-4 w-4" /></button></form></section>
      </div>
    </aside>
  </div>;
}
