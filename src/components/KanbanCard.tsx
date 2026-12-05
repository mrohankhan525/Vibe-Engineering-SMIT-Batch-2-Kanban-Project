"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import {
  getAssigneeAccent,
  getInitials,
  type Card,
  type ColumnAccent,
} from "@/lib/board";

const AVATAR_STYLES: Record<Exclude<ColumnAccent, "slate">, string> = {
  indigo:
    "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-500/30",
  teal: "bg-teal-100 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-500/20 dark:text-teal-300 dark:ring-teal-500/30",
  amber:
    "bg-amber-100 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-500/30",
};

interface CardSurfaceProps {
  card: Card;
  isOverlay?: boolean;
  onDelete?: () => void;
  dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
}

export function CardSurface({
  card,
  isOverlay = false,
  onDelete,
  dragHandleProps,
}: CardSurfaceProps) {
  const accent = getAssigneeAccent(card.assignee);
  const initials = getInitials(card.assignee);

  return (
    <div
      className={`group relative flex flex-col gap-2.5 rounded-xl border bg-white p-3.5 transition-all dark:bg-slate-900 ${
        isOverlay
          ? "rotate-1 border-indigo-400 shadow-xl ring-2 ring-indigo-500/25 dark:border-indigo-400"
          : "border-slate-200/90 shadow-xs hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:hover:border-indigo-500/50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
          {card.title}
        </h3>
        {onDelete && (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
            aria-label={`Delete ${card.title}`}
            className="shrink-0 rounded-lg p-1 text-slate-400 opacity-70 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {card.details}
        </p>
      )}

      <div className="flex items-center justify-between pt-1">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-tight ${AVATAR_STYLES[accent]}`}
          >
            {initials}
          </span>
          <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
            {card.assignee}
          </span>
        </div>

        <button
          type="button"
          aria-label={`Move ${card.title}`}
          {...dragHandleProps}
          className="rounded p-0.5 text-slate-300 transition-colors hover:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 group-hover:text-slate-400 dark:text-slate-700 dark:hover:text-slate-400 dark:group-hover:text-slate-500"
        >
          <GripVertical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface KanbanCardProps {
  card: Card;
  columnId: string;
  onDelete: (columnId: string, cardId: string) => void;
}

export function KanbanCard({ card, columnId, onDelete }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "card",
      columnId,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      {...listeners}
      className={`cursor-grab touch-none rounded-xl active:cursor-grabbing ${
        isDragging ? "opacity-35" : "opacity-100"
      }`}
    >
      <CardSurface
        card={card}
        onDelete={() => onDelete(columnId, card.id)}
        dragHandleProps={attributes}
      />
    </article>
  );
}
