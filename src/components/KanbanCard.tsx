"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, CheckSquare, GripVertical, Pencil, Trash2 } from "lucide-react";
import {
  formatDueDate,
  getAssigneeAccent,
  getInitials,
  type Card,
  type CardPriority,
  type ColumnAccent,
} from "@/lib/board";

const AVATAR_STYLES: Record<Exclude<ColumnAccent, "slate">, string> = {
  indigo:
    "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-500/30",
  teal: "bg-teal-100 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-500/20 dark:text-teal-300 dark:ring-teal-500/30",
  amber:
    "bg-amber-100 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-500/30",
};

const PRIORITY_STYLES: Record<
  CardPriority,
  { label: string; badgeClass: string; dotClass: string }
> = {
  low: {
    label: "Low",
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  medium: {
    label: "Medium",
    badgeClass:
      "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
    dotClass: "bg-amber-500 dark:bg-amber-400",
  },
  high: {
    label: "High",
    badgeClass:
      "bg-rose-50 text-rose-700 ring-1 ring-rose-200/90 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
    dotClass: "bg-rose-500 dark:bg-rose-400",
  },
};

interface CardSurfaceProps {
  card: Card;
  isOverlay?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  onOpenDetails?: () => void;
}

export function CardSurface({
  card,
  isOverlay = false,
  onEdit,
  onDelete,
  dragHandleProps,
  onOpenDetails,
}: CardSurfaceProps) {
  const accent = getAssigneeAccent(card.assignee);
  const initials = getInitials(card.assignee);
  const priorityStyle = PRIORITY_STYLES[card.priority];
  const formattedDate = formatDueDate(card.dueDate);

  return (
    <div
      className={`group relative flex flex-col gap-2.5 rounded-xl border bg-white/55 p-3.5 shadow-[0_12px_28px_-20px_rgba(15,23,42,0.55)] backdrop-blur-xl transition-all duration-300 after:pointer-events-none after:absolute after:inset-x-3 after:top-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white after:to-transparent after:content-[''] dark:bg-slate-950/38 dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.95)] ${
        isOverlay
          ? "rotate-1 border-indigo-400 shadow-xl ring-2 ring-indigo-500/25 dark:border-indigo-400"
          : `border-white/75 hover:-translate-y-1 hover:border-indigo-300/70 hover:shadow-[0_20px_42px_-22px_rgba(79,70,229,0.42)] dark:border-white/[0.09] dark:hover:border-indigo-300/30 dark:hover:shadow-[0_24px_44px_-22px_rgba(79,70,229,0.25)] ${card.priority === "high" ? "before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-rose-500 before:shadow-[0_0_12px_rgba(244,63,94,0.8)]" : card.priority === "medium" ? "before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-amber-400 before:shadow-[0_0_12px_rgba(251,191,36,0.7)]" : "before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-emerald-500 before:shadow-[0_0_12px_rgba(16,185,129,0.65)]"}`
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${priorityStyle.badgeClass}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dotClass}`}
          />
          {priorityStyle.label}
        </span>

        <div className="flex items-center gap-0.5">
          {onEdit && (
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onEdit();
              }}
              aria-label={`Edit ${card.title}`}
              className="rounded-lg p-1 text-slate-400 opacity-75 transition-colors hover:bg-indigo-50 hover:text-indigo-600 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onDelete();
              }}
              aria-label={`Delete ${card.title}`}
              className="rounded-lg p-1 text-slate-400 opacity-75 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <button type="button" onClick={onOpenDetails} className="text-left text-sm font-semibold leading-snug text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-300">
        {card.title}
      </button>

      {card.details && (
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {card.details}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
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

        <div className="flex shrink-0 items-center gap-1.5">
          {formattedDate && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span>{formattedDate}</span>
            </span>
          )}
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
      {card.subtasks && card.subtasks.length > 0 && <div className="flex items-center gap-2 pt-1"><CheckSquare className="h-3 w-3 text-slate-400" /><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${(card.subtasks.filter((subtask) => subtask.completed).length / card.subtasks.length) * 100}%` }} /></div><span className="text-[10px] tabular-nums text-slate-500">{card.subtasks.filter((subtask) => subtask.completed).length}/{card.subtasks.length}</span></div>}
    </div>
  );
}

interface KanbanCardProps {
  card: Card;
  columnId: string;
  onEdit: (columnId: string, card: Card) => void;
  onDelete: (columnId: string, cardId: string) => void;
  onOpenDetails: (card: Card) => void;
}

export function KanbanCard({
  card,
  columnId,
  onEdit,
  onDelete,
  onOpenDetails,
}: KanbanCardProps) {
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
        onEdit={() => onEdit(columnId, card)}
        onDelete={() => onDelete(columnId, card.id)}
        onOpenDetails={() => onOpenDetails(card)}
        dragHandleProps={attributes}
      />
    </article>
  );
}
