"use client";

import { useEffect, useRef, useState } from "react";
import { CheckSquare, Moon, Play, Search, Sparkles, Sun, Timer } from "lucide-react";

type Action = { label: string; group: string; icon: React.ReactNode; run: () => void };

export function CommandPalette({ open, onClose, onCreateTask, onPopulateDemo, onToggleTheme, onStartTimer }: {
  open: boolean; onClose: () => void; onCreateTask: () => void; onPopulateDemo: () => void;
  onToggleTheme: () => void; onStartTimer: () => void;
}) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const actions: Action[] = [
    { label: "Create task", group: "Board", icon: <CheckSquare className="h-4 w-4" />, run: onCreateTask },
    { label: "Populate demo project", group: "Board", icon: <Sparkles className="h-4 w-4" />, run: onPopulateDemo },
    { label: "Toggle Day / Night theme", group: "Appearance", icon: <Sun className="h-4 w-4" />, run: onToggleTheme },
    { label: "Start focus timer", group: "Focus", icon: <Timer className="h-4 w-4" />, run: onStartTimer },
  ];
  useEffect(() => { if (open) { setQuery(""); input.current?.focus(); } }, [open]);
  if (!open) return null;
  const filtered = actions.filter((action) => action.label.toLowerCase().includes(query.toLowerCase()));
  return <div className="fixed inset-0 z-[90] flex justify-center bg-slate-950/50 p-4 pt-[15vh] backdrop-blur-sm" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label="Command palette" onClick={(event) => event.stopPropagation()} className="h-fit w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900">
      <label className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-white/10"><Search className="h-4 w-4 text-slate-400" /><input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") onClose(); if (event.key === "Enter" && filtered[0]) { filtered[0].run(); onClose(); } }} placeholder="What would you like to do?" className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" /><kbd className="rounded bg-slate-100 px-2 py-1 text-[10px] text-slate-500 dark:bg-white/10">ESC</kbd></label>
      <div className="p-2">{filtered.map((action) => <button key={action.label} type="button" onClick={() => { action.run(); onClose(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-white/[0.06]"><span className="text-violet-500">{action.icon}</span><span className="flex-1 font-medium">{action.label}</span><span className="text-xs text-slate-400">{action.group}</span></button>)}{filtered.length === 0 && <p className="p-4 text-center text-sm text-slate-500">No matching actions</p>}</div>
      <footer className="flex justify-end border-t border-slate-200 px-4 py-2 text-[10px] text-slate-400 dark:border-white/10">Navigate with search · Enter to run · Esc to close</footer>
    </section>
  </div>;
}
