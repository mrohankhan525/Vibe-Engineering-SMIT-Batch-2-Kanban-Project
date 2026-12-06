"use client";

import { useRef } from "react";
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
    "bg-gradient-to-br from-indigo-500 to-violet-600 p-[2px] text-white shadow-[0_0_14px_rgba(99,102,241,0.3)]",
  teal: "bg-gradient-to-br from-teal-400 to-cyan-600 p-[2px] text-white shadow-[0_0_14px_rgba(20,184,166,0.3)]",
  amber:
    "bg-gradient-to-br from-amber-400 to-orange-600 p-[2px] text-white shadow-[0_0_14px_rgba(245,158,11,0.3)]",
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
  const surfaceRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isOverlay || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const tiltX = ((y / bounds.height) - 0.5) * -4;
    const tiltY = ((x / bounds.width) - 0.5) * 4;
    surfaceRef.current?.style.setProperty("--pointer-x", `${x}px`);
    surfaceRef.current?.style.setProperty("--pointer-y", `${y}px`);
    surfaceRef.current?.style.setProperty("--tilt-x", `${tiltX}deg`);
    surfaceRef.current?.style.setProperty("--tilt-y", `${tiltY}deg`);
  };

  const resetPointer = () => {
    surfaceRef.current?.style.setProperty("--tilt-x", "0deg");
    surfaceRef.current?.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div
      ref={surfaceRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      style={{ transform: "perspective(900px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))" }}
      className={`group relative isolate flex flex-col gap-3.5 overflow-hidden rounded-2xl border bg-white/75 p-4 shadow-[0_16px_38px_-24px_rgba(15,23,42,0.58)] ring-1 ring-white/40 backdrop-blur-2xl transition-[transform,box-shadow,border-color] duration-300 after:pointer-events-none after:absolute after:inset-x-3 after:top-0 after:z-10 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white after:to-transparent after:content-[''] before:pointer-events-none before:absolute before:inset-0 before:z-0 before:opacity-0 before:transition-opacity before:duration-300 before:content-[''] before:[background:radial-gradient(260px_circle_at_var(--pointer-x,50%)_var(--pointer-y,50%),rgba(99,102,241,0.22),transparent_72%)] hover:before:opacity-100 dark:border-white/[0.14] dark:bg-slate-900/75 dark:ring-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_48px_-24px_rgba(0,0,0,0.95)] ${
        isOverlay
          ? "rotate-1 border-indigo-400 shadow-xl ring-2 ring-indigo-500/25 dark:border-indigo-400"
          : "border-white/90 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_24px_48px_-22px_rgba(79,70,229,0.48)] hover:ring-indigo-200/70 dark:hover:border-cyan-300/45 dark:hover:ring-cyan-300/15 dark:hover:shadow-[0_24px_54px_-22px_rgba(34,211,238,0.22)]"
      }`}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-4 left-0 top-4 z-[1] w-[2px] rounded-full ${card.priority === "high" ? "bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.8)]" : card.priority === "medium" ? "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]" : "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.65)]"}`} />
      <div className="relative z-[1] flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-md ${priorityStyle.badgeClass}`}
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

      <button type="button" onClick={onOpenDetails} className="relative z-[1] text-left text-[13px] font-semibold leading-relaxed tracking-[-0.01em] text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-300">
        {card.title}
      </button>

      {card.details && (
        <p className="relative z-[1] text-xs leading-[1.65] text-slate-600 dark:text-slate-400">
          {card.details}
        </p>
      )}

      <div className="relative z-[1] flex items-center justify-between gap-2 pt-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tracking-tight ${AVATAR_STYLES[accent]}`}
          >
            <span className="flex h-full w-full items-center justify-center rounded-full bg-white/85 dark:bg-slate-950/85">{initials}</span>
          </span>
          <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
            {card.assignee}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/45 px-2 py-1 font-mono text-[10px] font-medium text-slate-600 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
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
      {card.subtasks && card.subtasks.length > 0 && <div className="relative z-[1] flex items-center gap-2 pt-1"><CheckSquare className="h-3 w-3 text-slate-400" /><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${(card.subtasks.filter((subtask) => subtask.completed).length / card.subtasks.length) * 100}%` }} /></div><span className="text-[10px] tabular-nums text-slate-500">{card.subtasks.filter((subtask) => subtask.completed).length}/{card.subtasks.length}</span></div>}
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
