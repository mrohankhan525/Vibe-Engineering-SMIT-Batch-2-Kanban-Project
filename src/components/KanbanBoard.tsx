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
import { Layers } from "lucide-react";
import {
  addCard,
  deleteCard,
  findColumnByCardId,
  moveCard,
  renameColumn,
  type Column,
  type NewCardInput,
} from "@/lib/board";
import { INITIAL_COLUMNS } from "@/lib/initial-data";
import { AddCardModal } from "./AddCardModal";
import { CardSurface } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";
import { ThemeToggle, type ThemeMode } from "./ThemeToggle";

export function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(INITIAL_COLUMNS);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [addingToColumnId, setAddingToColumnId] = useState<string | null>(null);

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

  const addingToColumn = addingToColumnId
    ? (columns.find((col) => col.id === addingToColumnId) ?? null)
    : null;

  const totalCards = columns.reduce(
    (sum, column) => sum + column.cards.length,
    0
  );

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

  const handleAddCard = (input: NewCardInput) => {
    if (!addingToColumnId) return;
    setColumns((prev) => addCard(prev, addingToColumnId, input));
    setAddingToColumnId(null);
  };

  const handleDeleteCard = (columnId: string, cardId: string) => {
    setColumns((prev) => deleteCard(prev, columnId, cardId));
  };

  return (
    <div
      data-testid="kanban-app"
      data-theme={theme}
      className={`${theme === "dark" ? "dark" : ""} min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100`}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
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

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-teal-500" aria-hidden="true" />
              <span>{columns.length} columns</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                /
              </span>
              <span data-testid="total-card-count" className="font-mono">
                {totalCards} cards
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
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                onRename={handleRenameColumn}
                onOpenAddCard={setAddingToColumnId}
                onDeleteCard={handleDeleteCard}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {addingToColumn && (
        <AddCardModal
          columnTitle={addingToColumn.title}
          onClose={() => setAddingToColumnId(null)}
          onSubmit={handleAddCard}
        />
      )}
    </div>
  );
}
