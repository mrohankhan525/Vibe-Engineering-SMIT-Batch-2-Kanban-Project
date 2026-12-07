"use client";

import { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import type { Card, Column, ColumnAccent } from "@/lib/board";
import { KanbanCard } from "./KanbanCard";

const ACCENT_DOT: Record<ColumnAccent, string> = {
  slate: "bg-slate-400 dark:bg-slate-400 dark:shadow-[0_0_10px_rgba(148,163,184,0.55)]",
  indigo: "bg-indigo-600 dark:bg-indigo-400 dark:shadow-[0_0_10px_rgba(129,140,248,0.65)]",
  amber: "bg-amber-500 dark:bg-amber-400 dark:shadow-[0_0_10px_rgba(251,191,36,0.6)]",
  teal: "bg-teal-600 dark:bg-teal-400 dark:shadow-[0_0_10px_rgba(45,212,191,0.65)]",
};

const ACCENT_TOP_BAR: Record<ColumnAccent, string> = {
  slate: "from-sky-300 via-indigo-400 to-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.65)]",
  indigo: "from-indigo-400 via-violet-400 to-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.7)]",
  amber: "from-amber-300 via-orange-400 to-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.62)]",
  teal: "from-teal-300 via-emerald-400 to-teal-300 shadow-[0_0_20px_rgba(45,212,191,0.65)]",
};

const COLUMN_BEAMS: Record<string, string> = {
  "col-backlog": "from-sky-300 via-indigo-400 to-sky-300 shadow-[0_0_22px_rgba(56,189,248,0.7)]",
  "col-todo": "from-indigo-400 via-violet-400 to-indigo-400 shadow-[0_0_22px_rgba(129,140,248,0.72)]",
  "col-progress": "from-amber-300 via-orange-400 to-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.65)]",
  "col-review": "from-fuchsia-300 via-pink-400 to-fuchsia-300 shadow-[0_0_22px_rgba(232,121,249,0.65)]",
  "col-done": "from-teal-300 via-emerald-400 to-teal-300 shadow-[0_0_22px_rgba(45,212,191,0.7)]",
};

const ACCENT_BADGE: Record<ColumnAccent, string> = {
  slate:
    "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  indigo:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  amber:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  teal: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
};

interface KanbanColumnProps {
  column: Column;
  visibleCards: Card[];
  isFiltering: boolean;
  onRename: (columnId: string, nextTitle: string) => void;
  onOpenAddCard: (columnId: string) => void;
  onOpenEditCard: (columnId: string, card: Card) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
  onOpenDetails: (card: Card) => void;
}

export function KanbanColumn({
  column,
  visibleCards,
  isFiltering,
  onRename,
  onOpenAddCard,
  onOpenEditCard,
  onDeleteCard,
  onOpenDetails,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      columnId: column.id,
    },
  });

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setDraftTitle(column.title);
    setIsEditing(true);
  };

  const commitRename = () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRename(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  };

  const cancelRename = () => {
    setDraftTitle(column.title);
    setIsEditing(false);
  };

  return (
    <section
      aria-label={column.title}
      data-testid={`column-${column.id}`}
      className={`relative flex h-full min-h-[540px] flex-col overflow-hidden rounded-2xl border transition-all duration-300 after:pointer-events-none after:absolute after:inset-x-3 after:top-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white/90 after:to-transparent after:content-[''] dark:border-x-white/[0.07] dark:border-b-white/[0.04] dark:border-t-white/15 dark:backdrop-blur-2xl ${
        isOver
          ? "border-indigo-400/70 bg-indigo-50/55 shadow-[0_18px_48px_-24px_rgba(99,102,241,0.55)] ring-2 ring-indigo-500/20 dark:border-indigo-400/50 dark:bg-indigo-950/35"
          : "border-white/80 bg-white/40 shadow-[0_12px_34px_-28px_rgba(15,23,42,0.6)] hover:border-indigo-200 dark:border-white/[0.08] dark:bg-[#0B0D18]/75 dark:shadow-[0_14px_38px_-28px_rgba(0,0,0,0.9)] dark:hover:-translate-y-1 dark:hover:border-cyan-300/35 dark:hover:shadow-[0_12px_32px_-8px_rgba(99,102,241,0.18)]"
      }`}
    >
      <div aria-hidden="true" className={`h-[2px] w-full bg-gradient-to-r ${COLUMN_BEAMS[column.id] ?? ACCENT_TOP_BAR[column.accent]}`} />

      <header className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${ACCENT_DOT[column.accent]}`}
          />
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              aria-label={`Rename ${column.title} column`}
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              onBlur={commitRename}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitRename();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  cancelRename();
                }
              }}
              className="w-full rounded-lg border border-indigo-500 bg-white px-2 py-0.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 dark:bg-slate-950 dark:text-slate-100"
            />
          ) : (
            <button
              type="button"
              onClick={startEditing}
              title="Click to rename column"
              aria-label={`Column title ${column.title}, click to rename`}
              className="group/title flex min-w-0 items-center gap-1.5 rounded-lg px-1 py-0.5 text-left transition-colors hover:bg-slate-200/70 dark:hover:bg-slate-800/80"
            >
              <h2 className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {column.title}
              </h2>
              <Pencil
                aria-hidden="true"
                className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover/title:opacity-100"
              />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            data-testid={`count-${column.id}`}
            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold ${ACCENT_BADGE[column.accent]}`}
          >
            {isFiltering
              ? `${visibleCards.length}/${column.cards.length}`
              : column.cards.length}
          </span>
          <button
            type="button"
            onClick={() => onOpenAddCard(column.id)}
            aria-label={`Add card to ${column.title}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={setNodeRef}
        data-testid={`dropzone-${column.id}`}
        className="flex flex-1 flex-col gap-2.5 px-3 py-2"
      >
        <SortableContext
          items={visibleCards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {visibleCards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              columnId={column.id}
              onEdit={onOpenEditCard}
              onDelete={onDeleteCard}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </SortableContext>

        {visibleCards.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 p-4 text-center text-xs font-medium text-slate-400 dark:border-slate-700/80 dark:text-slate-500">
            {isFiltering ? "No matching cards" : "Drop a card here"}
          </div>
        )}
      </div>

      <footer className="px-3 pt-1 pb-3">
        <button
          type="button"
          onClick={() => onOpenAddCard(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-transparent py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-indigo-600 dark:text-slate-400 dark:hover:border-slate-800 dark:hover:bg-slate-900 dark:hover:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add card</span>
        </button>
      </footer>
    </section>
  );
}
