"use client";

import { useEffect, useState } from "react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Layers, RotateCcw, Search, Users, X } from "lucide-react";
import {
  addCard,
  deleteCard,
  filterCards,
  findColumnByCardId,
  getUniqueAssignees,
  moveCard,
  renameColumn,
  updateCard,
  type Card,
  type CardInput,
  type Column,
} from "@/lib/board";
import { INITIAL_COLUMNS } from "@/lib/initial-data";
import { CardModal } from "./CardModal";
import { CardSurface } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";
import { ThemeToggle, type ThemeMode } from "./ThemeToggle";
import { useBoardData } from "@/lib/use-board-data";
import { supabase } from "@/lib/supabase";

type ModalState =
  | { mode: "create"; columnId: string }
  | { mode: "edit"; columnId: string; card: Card }
  | null;

type KanbanBoardProps = { userId?: string; email?: string };

export function KanbanBoard({ userId, email = "" }: KanbanBoardProps = {}) {
  const { columns, setColumns, loading, error } = useBoardData(userId);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("all");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeCard = activeCardId
    ? (findColumnByCardId(columns, activeCardId)?.column.cards.find(
        (card) => card.id === activeCardId
      ) ?? null)
    : null;

  const modalColumn = modalState
    ? (columns.find((col) => col.id === modalState.columnId) ?? null)
    : null;

  const assignees = getUniqueAssignees(columns);
  const isFiltering =
    searchQuery.trim().length > 0 || assigneeFilter !== "all";

  const filteredColumns = columns.map((column) => ({
    column,
    visibleCards: filterCards(column.cards, searchQuery, assigneeFilter),
  }));

  const totalCards = columns.reduce(
    (sum, column) => sum + column.cards.length,
    0
  );
  const visibleTotalCards = filteredColumns.reduce(
    (sum, entry) => sum + entry.visibleCards.length,
    0
  );

  if (loading) return <main className="p-10 text-center text-sm text-slate-500">Loading your board…</main>;
  if (error) return <main role="alert" className="p-10 text-center text-sm text-red-600">{error}</main>;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    setColumns((prev) => {
      const source = findColumnByCardId(prev, activeId);
      if (!source) return prev;

      const overCard = findColumnByCardId(prev, overId);
      const targetColumnId = overCard ? overCard.column.id : overId;

      if (source.column.id === targetColumnId) {
        return prev;
      }

      return moveCard(prev, activeId, overId);
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);

    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId !== overId) {
      setColumns((prev) => moveCard(prev, activeId, overId));
    }
  };

  const handleRenameColumn = (columnId: string, nextTitle: string) => {
    setColumns((prev) => renameColumn(prev, columnId, nextTitle));
  };

  const handleModalSubmit = (input: CardInput) => {
    if (!modalState) return;
    if (modalState.mode === "create") {
      setColumns((prev) => addCard(prev, modalState.columnId, input));
    } else {
      setColumns((prev) =>
        updateCard(prev, modalState.columnId, modalState.card.id, input)
      );
    }
    setModalState(null);
  };

  const handleDeleteCard = (columnId: string, cardId: string) => {
    setColumns((prev) => deleteCard(prev, columnId, cardId));
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setAssigneeFilter("all");
  };

  return (
    <div
      data-testid="kanban-app"
      data-theme={theme}
      className={`${theme === "dark" ? "dark" : ""} min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100`}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-sm">
              <Layers className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Cadence
                </h1>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  Board
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Delivery workflow across five stages
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {userId && (
              <>
                <span className="hidden text-xs text-slate-500 sm:block">{email}</span>
                <button type="button" onClick={() => void supabase?.auth.signOut()} className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900">Sign out</button>
              </>
            )}
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                aria-label="Search cards"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search cards..."
                className="w-48 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-56 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <Users
                aria-hidden="true"
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
              />
              <select
                aria-label="Filter by responsible person"
                value={assigneeFilter}
                onChange={(event) => setAssigneeFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-7 pl-8 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-indigo-400"
              >
                <option value="all">All owners</option>
                {assignees.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {isFiltering && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}

            <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 xl:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <span
                className="h-2 w-2 rounded-full bg-teal-500"
                aria-hidden="true"
              />
              <span>{columns.length} columns</span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-700"
              >
                /
              </span>
              <span data-testid="total-card-count" className="font-mono">
                {isFiltering
                  ? `${visibleTotalCards} of ${totalCards} cards`
                  : `${totalCards} cards`}
              </span>
            </div>

            <ThemeToggle theme={theme} onChange={setTheme} />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-6">
        <DndContext
          id="cadence-board-dnd"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCardId(null)}
        >
          <div className="grid flex-1 grid-flow-col auto-cols-[272px] gap-4 overflow-x-auto pb-4 lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-5 lg:overflow-x-visible">
            {filteredColumns.map(({ column, visibleCards }) => (
              <KanbanColumn
                key={column.id}
                column={column}
                visibleCards={visibleCards}
                isFiltering={isFiltering}
                onRename={handleRenameColumn}
                onOpenAddCard={(columnId) =>
                  setModalState({ mode: "create", columnId })
                }
                onOpenEditCard={(columnId, card) =>
                  setModalState({ mode: "edit", columnId, card })
                }
                onDeleteCard={handleDeleteCard}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {modalState && modalColumn && (
        <CardModal
          mode={modalState.mode}
          columnTitle={modalColumn.title}
          initialValues={
            modalState.mode === "edit"
              ? {
                  title: modalState.card.title,
                  details: modalState.card.details,
                  assignee: modalState.card.assignee,
                  priority: modalState.card.priority,
                  dueDate: modalState.card.dueDate,
                }
              : undefined
          }
          onClose={() => setModalState(null)}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}
