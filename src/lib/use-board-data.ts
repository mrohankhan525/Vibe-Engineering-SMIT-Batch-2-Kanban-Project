"use client";

import { useEffect, useState } from "react";
import type { Card, Column } from "@/lib/board";
import { INITIAL_COLUMNS } from "@/lib/initial-data";
import { supabase } from "@/lib/supabase";

type ColumnRow = { id: string; title: string; accent: Column["accent"]; position: number };
type CardRow = { id: string; column_id: string; title: string; details: string; assignee: string; priority: Card["priority"]; due_date: string | null; position: number };

export function useBoardData(userId?: string) {
  const [columns, setColumnsState] = useState<Column[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const setColumns = (next: Column[] | ((current: Column[]) => Column[])) => {
    setColumnsState((current) => typeof next === "function" ? next(current) : next);
  };

  useEffect(() => {
    if (!supabase || !userId) {
      setColumnsState(INITIAL_COLUMNS);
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
    if (!supabase || !userId || loading || error || !columns.length) return;
    const sync = async () => {
      const { error: updateError } = await supabase!.rpc("save_kanban_board", {
        p_columns: columns.map((column, position) => ({
          id: column.id, title: column.title, accent: column.accent, position,
          cards: column.cards.map((card, cardPosition) => ({
            id: card.id, title: card.title, details: card.details, assignee: card.assignee,
            priority: card.priority, due_date: card.dueDate || null, position: cardPosition,
          })),
        })),
      });
      if (updateError) setError("Could not save the board. Refresh to retry.");
    };
    const timeout = window.setTimeout(() => { void sync(); }, 350);
    return () => window.clearTimeout(timeout);
  }, [columns, loading, error, userId]);

  return { columns, setColumns, loading, error };
}
