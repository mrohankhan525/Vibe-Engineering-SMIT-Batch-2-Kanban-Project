"use client";

import { useEffect, useState } from "react";
import type { Card, Column } from "@/lib/board";
import { INITIAL_COLUMNS } from "@/lib/initial-data";
import { supabase } from "@/lib/supabase";

type ColumnRow = { id: string; title: string; accent: Column["accent"]; position: number };
type CardRow = { id: string; column_id: string; title: string; details: string; assignee: string; priority: Card["priority"]; due_date: string | null; position: number };

export function useBoardData(userId?: string, guestMode = false, onSaveError?: (message: string) => void) {
  const [columns, setColumnsState] = useState<Column[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const setColumns = (next: Column[] | ((current: Column[]) => Column[])) => {
    setColumnsState((current) => {
      const updated = typeof next === "function" ? next(current) : next;
      if (guestMode && typeof window !== "undefined") window.localStorage.setItem("cadence-guest-board", JSON.stringify(updated));
      return updated;
    });
  };

  const populateDemoProject = async () => {
    if (!userId || !supabase || guestMode) {
      setColumnsState((current) => current.length ? current : DEMO_COLUMNS);
      return;
    }

    const { data: board, error: boardError } = await supabase
      .from("boards").select("id").eq("owner_id", userId).single();
    if (boardError) throw boardError;
    const { data: existingColumns, error: columnsError } = await supabase
      .from("board_columns").select("id,position").eq("board_id", board.id).order("position");
    if (columnsError) throw columnsError;
    if (!existingColumns || existingColumns.length !== 5) throw new Error("The board columns are not ready yet.");

    const { data: existingCards, error: cardsError } = await supabase
      .from("cards").select("id").in("column_id", existingColumns.map((column) => column.id)).limit(1);
    if (cardsError) throw cardsError;
    if (existingCards?.length) throw new Error("Demo tasks can only be added to an empty board.");

    const { error: insertError } = await supabase.from("cards").insert(
      DEMO_COLUMNS.flatMap((column, columnPosition) => column.cards.map((card, position) => ({
        column_id: existingColumns.find((item) => item.position === columnPosition)!.id,
        title: card.title,
        details: card.details,
        assignee: card.assignee,
        priority: card.priority,
        due_date: card.dueDate || null,
        position,
      }))),
    );
    if (insertError) throw insertError;
    setColumnsState((current) => current.map((column, index) => ({
      ...column,
      cards: DEMO_COLUMNS[index].cards.map((card) => ({ ...card, id: `demo-${crypto.randomUUID()}` })),
    })));
  };

  useEffect(() => {
    if (!supabase || !userId || guestMode) {
      const saved = guestMode && typeof window !== "undefined" ? window.localStorage.getItem("cadence-guest-board") : null;
      if (saved) {
        try { setColumnsState(JSON.parse(saved) as Column[]); }
        catch { setColumnsState(INITIAL_COLUMNS); }
      } else {
        setColumnsState(INITIAL_COLUMNS);
      }
      setLoading(false);
      return;
    }
    let alive = true;
    const load = async () => {
      const { data: board, error: boardError } = await supabase!
        .from("boards").select("id").eq("owner_id", userId).maybeSingle();
      if (boardError) throw boardError;

      let boardId = board?.id;
      if (!boardId) {
        const { data: created, error: createError } = await supabase!
          .from("boards").insert({ owner_id: userId, title: "My Board" }).select("id").single();
        if (createError) throw createError;
        boardId = created.id;
      }

      let { data: columnRows, error: columnError } = await supabase!
        .from("board_columns").select("id,title,accent,position").eq("board_id", boardId).order("position");
      if (columnError) throw columnError;
      if (!columnRows?.length) {
        const { data: inserted, error: insertError } = await supabase!
          .from("board_columns").insert(INITIAL_COLUMNS.map(({ id, title, accent }, position) => ({ board_id: boardId, title, accent, position })))
          .select("id,title,accent,position").order("position");
        if (insertError) throw insertError;
        columnRows = inserted;
      }

      const { data: cardRows, error: cardError } = await supabase!
        .from("cards").select("id,column_id,title,details,assignee,priority,due_date,position")
        .in("column_id", (columnRows ?? []).map((column) => column.id)).order("position");
      if (cardError) throw cardError;
      const result = (columnRows as ColumnRow[]).map((column) => ({
        ...column,
        cards: ((cardRows ?? []) as CardRow[]).filter((card) => card.column_id === column.id).map((card) => ({
          id: card.id, title: card.title, details: card.details, assignee: card.assignee,
          priority: card.priority, dueDate: card.due_date ?? "",
        })),
      }));
      if (alive) setColumnsState(result);
    };

    void load().catch((cause: unknown) => {
      if (alive) setError(cause instanceof Error ? cause.message : "Could not load your board.");
    }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [userId]);

  useEffect(() => {
    if (guestMode || !supabase || !userId || loading || error || !columns.length) return;
    const sync = async () => {
      const { error: updateError } = await supabase!.rpc("save_kanban_board", {
        p_columns: columns.map((column, position) => ({
          id: column.id, title: column.title, accent: column.accent, position,
          cards: column.cards.map((card, cardPosition) => ({
            id: isDatabaseId(card.id) ? card.id : null,
            title: card.title,
            details: card.details,
            assignee: card.assignee,
            priority: card.priority,
            due_date: card.dueDate.trim() || null,
            position: cardPosition,
          })),
        })),
      });
      if (updateError) onSaveError?.(updateError.message);
    };
    const timeout = window.setTimeout(() => { void sync(); }, 350);
    return () => window.clearTimeout(timeout);
  }, [columns, loading, error, userId, guestMode, onSaveError]);

  return { columns, setColumns, loading, error, populateDemoProject };
}

const DEMO_COLUMNS: Column[] = [
  { id: "demo-0", title: "Backlog", accent: "slate", cards: [
    { id: "demo-a", title: "Map onboarding journey", details: "Document the first-session flow and identify activation drop-offs.", assignee: "Maya Chen", priority: "medium", dueDate: "2026-07-16" },
    { id: "demo-b", title: "Define API error contract", details: "Align error codes and response shapes across public endpoints.", assignee: "Jordan Lee", priority: "low", dueDate: "2026-07-20" },
  ] },
  { id: "demo-1", title: "To Do", accent: "indigo", cards: [
    { id: "demo-c", title: "Add workspace invitations", details: "Build invite links with role selection and clear expiry states.", assignee: "Avery Patel", priority: "high", dueDate: "2026-07-12" },
    { id: "demo-d", title: "Create billing settings page", details: "Show plan, renewal date, and a link to manage payment details.", assignee: "Sam Rivera", priority: "medium", dueDate: "2026-07-18" },
  ] },
  { id: "demo-2", title: "In Progress", accent: "amber", cards: [
    { id: "demo-e", title: "Ship activity feed", details: "Record key workspace events and render a paginated timeline.", assignee: "Maya Chen", priority: "high", dueDate: "2026-07-10" },
    { id: "demo-f", title: "Improve search indexing", details: "Index task titles and descriptions for fast cross-board search.", assignee: "Jordan Lee", priority: "medium", dueDate: "2026-07-14" },
  ] },
  { id: "demo-3", title: "In Review", accent: "indigo", cards: [
    { id: "demo-g", title: "Add keyboard navigation", details: "Review accessible shortcuts for moving between board columns.", assignee: "Avery Patel", priority: "low", dueDate: "2026-07-11" },
  ] },
  { id: "demo-4", title: "Done", accent: "teal", cards: [
    { id: "demo-h", title: "Set up CI checks", details: "Run lint, type checks, and unit tests on every pull request.", assignee: "Sam Rivera", priority: "low", dueDate: "2026-07-08" },
  ] },
];

function isDatabaseId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}
