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
    "bg-gradient-to-br from-indigo-500 to-violet-600 p-[2px] text-white shadow-[0_0_14px_rgba(99,102,241,0.3)]",
  teal: "bg-gradient-to-br from-teal-400 to-cyan-600 p-[2px] text-white shadow-[0_0_14px_rgba(20,184,166,0.3)]",
  amber:
    "bg-gradient-to-br from-rose-500 to-red-600 p-[2px] text-white shadow-[0_0_14px_rgba(239,68,68,0.24)]",
};

const PRIORITY_STYLES: Record<
  CardPriority,
  { label: string; badgeClass: string; dotClass: string }
> = {
  low: {
    label: "Low",
    badgeClass:
      "bg-slate-100 text-slate-700 ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-slate-200 dark:ring-white/20",
    dotClass: "bg-slate-500 dark:bg-slate-200",
  },
  medium: {
    label: "Medium",
    badgeClass:
      "bg-blue-50 text-blue-800 ring-1 ring-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/40 dark:shadow-[0_0_12px_rgba(59,130,246,0.2)]",
    dotClass: "bg-blue-500 dark:bg-blue-400",
  },
  high: {
    label: "High",
    badgeClass:
      "bg-rose-50 text-rose-700 ring-1 ring-rose-200/90 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/40 dark:shadow-[0_0_12px_rgba(244,63,94,0.18)]",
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
  const searchableCardText = `${card.title} ${card.details}`;
  const category = /\b(ai|model|neural|prompt)\b/i.test(searchableCardText)
    ? "AI ENGINE"
    : /\b(architecture|infrastructure|system design)\b/i.test(searchableCardText)
      ? "ARCHITECTURE"
      : /\b(design|brand|visual|ux|interface)\b/i.test(searchableCardText)
        ? "DESIGN"
        : /\b(api|endpoint|backend|service)\b/i.test(searchableCardText)
          ? "CORE API"
          : "EXECUTION";
  return (
    <div
      className={`spider-card-surface group relative flex flex-col gap-3.5 overflow-hidden rounded-2xl border bg-white/85 p-4 shadow-[0_12px_26px_-22px_rgba(15,23,42,0.7)] ring-1 ring-white/40 transition-all duration-300 after:pointer-events-none after:absolute after:inset-x-3 after:top-0 after:z-10 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white after:to-transparent after:content-[''] dark:border-x-white/[0.07] dark:border-b-white/[0.04] dark:border-t-white/15 dark:bg-[#0A1124]/95 dark:backdrop-blur-2xl dark:ring-white/[0.035] dark:shadow-[0_14px_30px_-20px_rgba(0,0,0,0.9)] ${
        isOverlay
          ? "rotate-1 border-indigo-400 shadow-xl ring-2 ring-indigo-500/25 dark:border-indigo-400"
          : "border-white/90 hover:-translate-y-0.5 hover:border-rose-300 hover:ring-1 hover:ring-rose-300/30 dark:hover:-translate-y-1 dark:hover:border-sky-400/40 dark:hover:bg-[#111B32] dark:hover:shadow-[0_12px_32px_-8px_rgba(56,189,248,0.18)] dark:hover:ring-sky-300/15"
      }`}
    >
      <span aria-hidden="true" className="spider-card-ticks" />
      <SpiderCardWebAccent />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-4 left-0 top-4 z-[1] w-[2px] rounded-full ${card.priority === "high" ? "bg-gradient-to-b from-rose-200 via-rose-500 to-rose-950 shadow-[0_0_12px_rgba(244,63,94,0.8)]" : card.priority === "medium" ? "bg-gradient-to-b from-orange-100 via-orange-400 to-rose-900 shadow-[0_0_12px_rgba(251,146,60,0.5)]" : "bg-gradient-to-b from-emerald-100 via-emerald-400 to-cyan-900 shadow-[0_0_12px_rgba(16,185,129,0.65)]"}`} />
      <div className="relative z-[1] flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className={`spider-priority-pill inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm ${priorityStyle.badgeClass}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dotClass}`} />
            {priorityStyle.label}
          </span>
          <span className="truncate rounded-full border border-slate-200/80 bg-slate-100/70 px-2 py-1 text-[8px] font-bold tracking-[0.12em] text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-400">{category}</span>
        </div>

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
              className="rounded-lg p-1 text-slate-400 opacity-75 transition-colors hover:bg-rose-50 hover:text-rose-700 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-rose-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-sky-500/15 dark:hover:text-sky-200"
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

      <button type="button" onClick={onOpenDetails} className="relative z-[1] text-left text-[13px] font-semibold leading-relaxed tracking-[-0.01em] text-slate-900 hover:text-rose-700 dark:text-slate-100 dark:hover:text-sky-200">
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
            <span className="flex h-full w-full items-center justify-center rounded-full bg-white/85 text-slate-800 dark:bg-slate-950/85 dark:text-white">{initials}</span>
          </span>
          <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
            {card.assignee}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/70 px-2 py-1 font-mono text-[10px] font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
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
      {card.subtasks && card.subtasks.length > 0 && <div className="relative z-[1] flex items-center gap-2 pt-1"><CheckSquare className="h-3 w-3 text-slate-400" /><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-cyan-400 transition-all" style={{ width: `${(card.subtasks.filter((subtask) => subtask.completed).length / card.subtasks.length) * 100}%` }} /></div><span className="text-[10px] tabular-nums text-slate-500">{card.subtasks.filter((subtask) => subtask.completed).length}/{card.subtasks.length}</span></div>}
    </div>
  );
}

function SpiderCardWebAccent() {
  return <svg aria-hidden="true" viewBox="0 0 100 100" className="spider-card-web-accent">
    <g fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" strokeLinejoin="round">
      <path d="M100 0H0v100M100 20H20v80M100 40H40v60M100 60H60v40M0 0l100 100M20 0l80 80M40 0l60 60M60 0l40 40M0 20l80 80M0 40l60 60M0 60l40 40"/>
    </g>
  </svg>;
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
      className={`relative cursor-grab touch-none rounded-xl active:cursor-grabbing ${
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
