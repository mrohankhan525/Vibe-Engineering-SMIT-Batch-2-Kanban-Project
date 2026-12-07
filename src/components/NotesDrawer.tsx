"use client";

import { ArrowUpRight, NotebookPen, X } from "lucide-react";

export function NotesDrawer({ notes, onChange, onClose, onConvert }: { notes: string; onChange: (notes: string) => void; onClose: () => void; onConvert: (line: string) => void }) {
  const lines = notes.split("\n").map((line) => line.trim()).filter(Boolean);
  return <div className="fixed inset-0 z-[85] flex justify-end bg-slate-950/55" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <aside role="dialog" aria-modal="true" aria-labelledby="notes-title" className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#090a12]/95 p-5 text-slate-100 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-6">
      <header className="flex items-start justify-between gap-4"><div><span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-300"><NotebookPen className="h-3.5 w-3.5"/>Workspace notes</span><h2 id="notes-title" className="mt-2 text-xl font-bold">Executive scratchpad</h2><p className="mt-1 text-xs text-slate-500">Autosaved privately in this browser.</p></div><button type="button" onClick={onClose} aria-label="Close notes" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-4 w-4"/></button></header>
      <label className="mt-5 flex min-h-0 flex-1 flex-col text-xs font-semibold text-slate-300">Notes<textarea value={notes} onChange={(event) => onChange(event.target.value)} placeholder="Meeting ideas, decisions, follow-ups…" className="mt-2 min-h-48 flex-1 resize-none rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-sm font-normal leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-300/30 focus:ring-2 focus:ring-violet-400/10" /></label>
      <section className="mt-5 border-t border-white/[0.08] pt-4"><h3 className="mb-2 text-xs font-bold text-slate-300">Turn a note into a task</h3>{lines.length ? <ul className="max-h-48 space-y-1.5 overflow-y-auto">{lines.map((line, index) => <li key={`${index}-${line}`} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2"><span className="min-w-0 truncate text-xs text-slate-400">{line}</span><button type="button" onClick={() => onConvert(line)} aria-label={`Convert note to task: ${line}`} className="shrink-0 rounded-lg p-1.5 text-violet-300 hover:bg-violet-400/10"><ArrowUpRight className="h-3.5 w-3.5"/></button></li>)}</ul> : <p className="text-[11px] text-slate-600">Add one idea per line to create tasks from notes.</p>}</section>
    </aside>
  </div>;
}
