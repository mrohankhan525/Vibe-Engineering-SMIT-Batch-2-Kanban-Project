"use client";

import { useEffect, useRef, useState } from "react";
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
import { BadgeCheck, CalendarDays, CheckCircle2, Clock3, Command, Download, FileText, Layers, Mic, Pause, Play, RotateCcw, Search, Sparkles, Target, Users, X } from "lucide-react";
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
  type Subtask,
} from "@/lib/board";
import { INITIAL_COLUMNS } from "@/lib/initial-data";
import { CardModal } from "./CardModal";
import { CardSurface } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";
import { ThemeToggle, type ThemeMode } from "./ThemeToggle";
import { useBoardData } from "@/lib/use-board-data";
import { supabase } from "@/lib/supabase";
import { AiProjectBuilder } from "./AiProjectBuilder";
import { CommandPalette } from "./CommandPalette";
import { ExecutiveAnalytics } from "./ExecutiveAnalytics";
import { CardDetailsDrawer } from "./CardDetailsDrawer";
import { VortexMark } from "./VortexMark";
import { AmbientSoundStudio } from "./AmbientSoundStudio";
import { ExecutiveBriefing } from "./ExecutiveBriefing";
import { TimelineView } from "./TimelineView";
import { NotesDrawer } from "./NotesDrawer";

type ModalState =
  | { mode: "create"; columnId: string }
  | { mode: "edit"; columnId: string; card: Card }
  | null;

type KanbanBoardProps = { userId?: string; email?: string; guestMode?: boolean; onExitGuest?: () => void };
type SpeechResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type WorkspaceBoard = { id: string; name: string; columns: Column[] };
type WorkspaceView = "board" | "analytics" | "timeline";
type FocusFilter = "all" | "high" | "mine";

const STARTER_WORKSPACES = ["Product Launch", "Marketing Sprint", "Personal Goals"];

export function KanbanBoard({ userId, email = "", guestMode = false, onExitGuest }: KanbanBoardProps = {}) {
  const [theme, setTheme] = useState<ThemeMode>("midnight");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoMessage, setDemoMessage] = useState("");
  const [celebration, setCelebration] = useState(false);
  const [saveToast, setSaveToast] = useState("");
  const [builderOpen, setBuilderOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [detailCardId, setDetailCardId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [workspaces, setWorkspaces] = useState<WorkspaceBoard[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const subtasksHydrated = useRef(false);
  const [view, setView] = useState<WorkspaceView>("board");
  const [focusFilter, setFocusFilter] = useState<FocusFilter>("all");
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [notesReadyKey, setNotesReadyKey] = useState("");
  const reportSaveError = (message: string) => {
    setSaveToast(`Could not save changes: ${message}`);
    window.setTimeout(() => setSaveToast(""), 5000);
  };
  const { columns: boardColumns, setColumns: setBoardColumns, loading, error, populateDemoProject } = useBoardData(userId, guestMode, reportSaveError);
  const columns = activeWorkspaceId ? workspaces.find((item) => item.id === activeWorkspaceId)?.columns ?? boardColumns : boardColumns;
  const notesStorageKey = `vortex-notes-${userId ?? "guest"}-${activeWorkspaceId || "default"}`;
  const setColumns = (next: Column[] | ((current: Column[]) => Column[])) => {
    if (!activeWorkspaceId) { setBoardColumns(next); return; }
    setWorkspaces((current) => {
      const updated = current.map((workspace) => workspace.id === activeWorkspaceId
        ? { ...workspace, columns: typeof next === "function" ? next(workspace.columns) : next }
        : workspace);
      if (guestMode && typeof window !== "undefined") window.localStorage.setItem("cadence-workspaces", JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    if (loading || subtasksHydrated.current || !columns.length) return;
    const key = `cadence-subtasks-${userId ?? "guest"}`;
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) ?? "{}") as Record<string, Subtask[]>;
      if (Object.keys(saved).length) setColumns((current) => current.map((column) => ({
        ...column,
        cards: column.cards.map((card) => saved[card.id] ? { ...card, subtasks: saved[card.id] } : card),
      })));
    } catch { window.localStorage.removeItem(key); }
    subtasksHydrated.current = true;
  }, [loading, columns.length, userId]);

  useEffect(() => {
    if (!subtasksHydrated.current) return;
    const saved = Object.fromEntries(columns.flatMap((column) => column.cards.filter((card) => card.subtasks?.length).map((card) => [card.id, card.subtasks])));
    window.localStorage.setItem(`cadence-subtasks-${userId ?? "guest"}`, JSON.stringify(saved));
  }, [columns, userId]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPaletteOpen((open) => !open); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme !== "daylight");
    document.documentElement.dataset.theme = theme;
    if (typeof window !== "undefined") window.localStorage.setItem("cadence-theme", theme);
  }, [theme]);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("cadence-theme") as ThemeMode | null;
    if (savedTheme && ["daylight", "midnight", "cyber", "gold"].includes(savedTheme)) setTheme(savedTheme);
    const savedWorkspaces = window.localStorage.getItem(`cadence-workspaces-${userId ?? "guest"}`) ?? window.localStorage.getItem("cadence-workspaces");
    if (savedWorkspaces) {
      try {
        const parsed = JSON.parse(savedWorkspaces) as WorkspaceBoard[];
        if (parsed.length) { setWorkspaces(parsed); setActiveWorkspaceId(parsed[0].id); return; }
      } catch { window.localStorage.removeItem("cadence-workspaces"); }
    }
    if (!userId && !guestMode) {
      const initial = STARTER_WORKSPACES.map((name, index) => ({ id: `workspace-${index}`, name, columns: index === 0 ? INITIAL_COLUMNS : emptyWorkspaceColumns() }));
      setWorkspaces(initial); setActiveWorkspaceId(initial[0].id);
    }
  }, [userId, guestMode]);

  useEffect(() => {
    if (!workspaces.length) return;
    const key = `cadence-workspaces-${userId ?? "guest"}`;
    window.localStorage.setItem(key, JSON.stringify(workspaces));
    if (guestMode) window.localStorage.setItem("cadence-workspaces", JSON.stringify(workspaces));
  }, [workspaces, userId, guestMode]);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setNotesReadyKey("");
    setNotes(window.localStorage.getItem(notesStorageKey) ?? "");
    setNotesReadyKey(notesStorageKey);
  }, [notesStorageKey, activeWorkspaceId]);

  useEffect(() => {
    if (notesReadyKey === notesStorageKey) window.localStorage.setItem(notesStorageKey, notes);
  }, [notes, notesReadyKey, notesStorageKey]);

  useEffect(() => {
    if (!workspaces.length && boardColumns.length) {
      const initial = STARTER_WORKSPACES.map((name, index) => ({ id: `workspace-${userId}-${index}`, name, columns: index === 0 ? boardColumns : emptyWorkspaceColumns() }));
      setWorkspaces(initial); setActiveWorkspaceId(initial[0].id);
    }
  }, [userId, boardColumns, workspaces.length]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => setSecondsLeft((value) => {
      if (value <= 1) { setTimerRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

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
  const isFiltering = searchQuery.trim().length > 0 || assigneeFilter !== "all" || focusFilter !== "all";
  const focusAliases = [email.toLowerCase(), email.toLowerCase().split("@")[0]].filter(Boolean);
  const filteredColumns = columns.map((column) => {
    let visibleCards = filterCards(column.cards, searchQuery, assigneeFilter);
    if (focusFilter === "high") visibleCards = visibleCards.filter((card) => card.priority === "high");
    if (focusFilter === "mine") visibleCards = visibleCards.filter((card) => {
      const owner = card.assignee.toLowerCase();
      return focusAliases.length ? focusAliases.some((alias) => owner.includes(alias)) : owner === "unassigned";
    });
    return { column, visibleCards };
  });

  const totalCards = columns.reduce(
    (sum, column) => sum + column.cards.length,
    0
  );
  const visibleTotalCards = filteredColumns.reduce(
    (sum, entry) => sum + entry.visibleCards.length,
    0
  );
  const completedTasks = columns.find((column) => column.title.toLowerCase() === "done")?.cards.length ?? 0;
  const highPriorityTasks = columns.reduce((total, column) => total + column.cards.filter((card) => card.priority === "high").length, 0);
  const completion = totalCards ? Math.round((completedTasks / totalCards) * 100) : 0;
  const detailLocation = detailCardId ? findColumnByCardId(columns, detailCardId) : null;
  const detailCard = detailLocation?.column.cards.find((card) => card.id === detailCardId) ?? null;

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
      const target = columns.find((column) => column.id === overId)?.title ?? findColumnByCardId(columns, overId)?.column.title;
      const source = findColumnByCardId(columns, activeId);
      const movedIntoDone = target?.toLowerCase() === "done" && source?.column.title.toLowerCase() !== "done";
      setColumns((prev) => moveCard(prev, activeId, overId));
      if (movedIntoDone) triggerCelebration();
    }
  };

  const triggerCelebration = () => {
    setCelebration(true);
    window.setTimeout(() => setCelebration(false), 1300);
  };

  const handlePopulateDemo = async () => {
    setDemoBusy(true); setDemoMessage("");
    try {
      if (guestMode) {
        setColumns((current) => current.some((column) => column.cards.length) ? current : DEMO_GUEST_COLUMNS);
      } else await populateDemoProject();
    }
    catch (cause) { setDemoMessage(cause instanceof Error ? cause.message : "Could not add demo tasks."); }
    finally { setDemoBusy(false); }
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

  const buildProject = (nextColumns: Column[]) => {
    setColumns(nextColumns);
    setBuilderOpen(false);
  };

  const updateSubtasks = (subtasks: Subtask[]) => {
    if (!detailCardId) return;
    setColumns((current) => current.map((column) => ({
      ...column,
      cards: column.cards.map((card) => card.id === detailCardId ? { ...card, subtasks } : card),
    })));
  };

  const startVoiceTask = () => {
    setVoiceMessage("");
    const speechWindow = window as Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor };
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) { setVoiceMessage("Voice input is not supported in this browser. Try a recent version of Chrome."); return; }
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: SpeechResultEvent) => {
      const title = event.results[0]?.[0]?.transcript.trim();
      const todo = columns.find((column) => column.title.toLowerCase() === "to do") ?? columns[1];
      if (title && todo) setColumns((current) => addCard(current, todo.id, { title, details: "", assignee: "Unassigned", priority: "medium", dueDate: "" }));
      setIsListening(false);
    };
    recognition.onerror = () => { setIsListening(false); setVoiceMessage("Could not capture speech. Check microphone permission and try again."); };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const exportCsv = () => {
    const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [["Task", "Stage", "Priority", "Owner", "Due Date"], ...columns.flatMap((column) => column.cards.map((card) => [card.title, column.title, card.priority, card.assignee, card.dueDate]))];
    const csv = rows.map((row) => row.map((value) => quote(value ?? "")).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "cadence-task-report.csv"; link.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteCard = (columnId: string, cardId: string) => {
    setColumns((prev) => deleteCard(prev, columnId, cardId));
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setAssigneeFilter("all");
    setFocusFilter("all");
  };

  const convertNoteToTask = (title: string) => {
    const todo = columns.find((column) => /to do/i.test(column.title)) ?? columns[0];
    if (!todo) return;
    setColumns((current) => addCard(current, todo.id, { title, details: "Added from workspace notes.", assignee: email || "Unassigned", priority: "medium", dueDate: "" }));
  };

  return (
    <div
      data-testid="kanban-app"
      data-theme={theme}
      className={`${theme !== "daylight" ? "dark" : ""} relative isolate min-h-screen flex flex-col bg-transparent text-slate-900 transition-colors dark:text-slate-100`}
    >
      <div aria-hidden="true" className="vortex-cosmic-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
      {guestMode && <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 px-4 py-2 text-center text-xs font-semibold text-white shadow-lg shadow-indigo-500/20">Guest Preview Mode — Sign Up to Save to Cloud <button type="button" onClick={onExitGuest} className="ml-3 rounded-full bg-white/15 px-2.5 py-1 font-bold hover:bg-white/25">Sign up</button></div>}
      {saveToast && (
        <div role="status" className="fixed right-5 top-5 z-[70] max-w-sm rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm font-medium text-rose-700 shadow-xl dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-300">
          {saveToast}
        </div>
      )}
      <header className="sticky top-0 z-30 bg-transparent px-3 pt-3">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3 shadow-[0_16px_45px_-34px_rgba(15,23,42,0.55)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#080911]/90 dark:shadow-[0_18px_50px_-32px_rgba(0,0,0,0.9)] sm:px-5">
          <div className="flex items-center gap-3">
            <VortexMark className="h-11 w-11" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="flex items-center gap-2 bg-gradient-to-r from-slate-800 via-indigo-700 to-cyan-700 bg-clip-text text-2xl font-black tracking-tight text-transparent dark:from-white dark:via-cyan-100 dark:to-violet-300 sm:text-3xl">
                  Vortex OS <span className="rounded-md border border-slate-300/70 bg-white/60 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-normal text-slate-500 dark:border-white/10 dark:bg-white/[0.045] dark:text-slate-400">v2.4</span>
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70"/><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500"/></span>
                  System Online
                </span>
                <a href="https://github.com/mrohankhan525" target="_blank" rel="noreferrer" className="group/founder inline-flex items-center gap-1.5 rounded-full border border-slate-300/80 bg-white/75 px-3 py-1.5 text-sm shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 dark:border-white/15 dark:bg-white/[0.05] dark:hover:border-white/25 dark:hover:bg-white/[0.08]">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Crafted by</span>
                  <span className="font-bold tracking-tight text-slate-700 dark:text-slate-100">Mohammad Rohan</span>
                  <BadgeCheck aria-hidden="true" className="h-4 w-4 text-slate-500 dark:text-slate-300" />
                </a>
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Neural Executive Workspace
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 px-2 py-1.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <select aria-label="Switch workspace" value={activeWorkspaceId} onChange={(event) => setActiveWorkspaceId(event.target.value)} className="max-w-40 bg-transparent text-xs font-semibold text-slate-700 outline-none dark:text-slate-200">
                {(workspaces.length ? workspaces : [{ id: "default", name: "Product Launch" }]).map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}
              </select>
              <button type="button" aria-label="Create workspace" onClick={() => setWorkspaceName("New Workspace")} className="rounded-md px-1.5 text-sm font-bold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-white/10">+</button>
            </div>
            <div role="group" aria-label="Workspace view" className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]">
              {([["board", "Board"], ["analytics", "Analytics"], ["timeline", "Timeline"]] as const).map(([id, label]) => <button key={id} type="button" onClick={() => setView(id)} aria-pressed={view === id} className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${view === id ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300" : "text-slate-500 hover:text-slate-900 dark:text-slate-400"}`}>{label}</button>)}
            </div>
            <button type="button" onClick={() => setBriefingOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/50 bg-violet-50/70 px-2.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 dark:border-violet-300/15 dark:bg-violet-400/[0.06] dark:text-violet-200 dark:hover:bg-violet-400/10"><Sparkles className="h-3.5 w-3.5"/>Briefing</button>
            <button type="button" onClick={() => setNotesOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.07]"><FileText className="h-3.5 w-3.5"/>Notes</button>
            <button type="button" onClick={() => setBuilderOpen(true)} className="inline-flex items-center gap-2 rounded-xl border border-violet-300/70 bg-violet-50/80 px-3 py-2 text-xs font-bold text-violet-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-200"><Sparkles className="h-3.5 w-3.5" />AI Project Builder</button>
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"><Download className="h-3.5 w-3.5" />Export CSV Report</button>
            <button type="button" onClick={startVoiceTask} aria-label={isListening ? "Listening for a task" : "Create task by voice"} className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${isListening ? "animate-pulse border-rose-400 bg-rose-500/10 text-rose-600" : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"}`}><Mic className="h-3.5 w-3.5" />{isListening ? "Listening…" : "Voice task"}</button>
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Open command palette" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 px-2.5 py-2 text-xs font-semibold text-slate-500 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"><Command className="h-3.5 w-3.5" /><span>Ctrl K</span></button>
            <button type="button" onClick={() => void handlePopulateDemo()} disabled={demoBusy || totalCards > 0} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-indigo-500/35 disabled:cursor-not-allowed disabled:opacity-50">
              <Sparkles className="h-3.5 w-3.5" />{demoBusy ? "Adding tasks…" : "Populate Demo Project"}
            </button>
            <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/70 px-2 py-1.5 text-xs shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <Clock3 className="mr-1 h-3.5 w-3.5 text-indigo-500" />
              <span className="min-w-[38px] font-mono font-semibold tabular-nums">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</span>
              <button type="button" aria-label={timerRunning ? "Pause focus timer" : "Start focus timer"} onClick={() => setTimerRunning((running) => !running)} className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-white/10">{timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</button>
              <button type="button" aria-label="Restart focus session" onClick={() => { setTimerRunning(false); setSecondsLeft(25 * 60); }} className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-white/10"><RotateCcw className="h-3.5 w-3.5" /></button>
            </div>
            <AmbientSoundStudio />
            {(userId || guestMode) && (
              <>
                {!guestMode && <span className="hidden text-xs text-slate-500 sm:block">{email}</span>}
                <button type="button" onClick={() => guestMode ? onExitGuest?.() : void supabase?.auth.signOut()} className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900">{guestMode ? "Exit preview" : "Sign out"}</button>
              </>
            )}
            <div role="group" aria-label="Quick focus filters" className="flex items-center rounded-xl border border-slate-200 bg-white/60 p-1 dark:border-white/10 dark:bg-white/[0.035]">
              {([["all", "All"], ["high", "High priority"], ["mine", "My focus"]] as const).map(([id, label]) => <button key={id} type="button" onClick={() => setFocusFilter(id)} aria-pressed={focusFilter === id} className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold transition ${focusFilter === id ? "bg-white text-indigo-600 shadow-sm dark:bg-white/10 dark:text-cyan-200" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"}`}>{label}</button>)}
            </div>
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

      <main className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-6">
        {voiceMessage && <p role="status" className="mb-3 text-xs text-amber-700 dark:text-amber-300">{voiceMessage}</p>}
        {celebration && <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center"><div className="animate-bounce rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-emerald-500/30">Task complete. Nice work!</div></div>}
        {view === "board" && <section aria-label="Project progress" className="mb-6 grid gap-3 rounded-3xl border border-slate-200/80 bg-white/75 p-4 shadow-sm backdrop-blur-2xl sm:grid-cols-2 lg:grid-cols-4 dark:border-white/[0.08] dark:bg-white/[0.025] dark:shadow-[0_20px_80px_-35px_rgba(99,102,241,0.24)]">
          <Kpi icon={<Layers className="h-4 w-4" />} label="ACTIVE MISSIONS" subtitle="Across 5 execution stages" value={totalCards} tint="indigo" />
          <Kpi icon={<Target className="h-4 w-4" />} label="CRITICAL FOCUS" subtitle="Requires immediate attention" value={highPriorityTasks} tint="rose" />
          <Kpi icon={<CheckCircle2 className="h-4 w-4" />} label="SHIPPED & DONE" subtitle="Verified deliverables" value={`${completedTasks} / ${totalCards}`} tint="emerald" />
          <Kpi icon={<Clock3 className="h-4 w-4" />} label="VELOCITY SCORE" subtitle="Real-time execution momentum" value={`${completion}%`} tint="cyan"><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="vortex-progress h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-300 transition-[width] duration-700 ease-out" style={{ width: `${completion}%` }} /></div></Kpi>
        </section>}
        {demoMessage && <p role="status" className="mb-3 text-sm text-amber-700 dark:text-amber-300">{demoMessage}</p>}
        {view === "analytics" ? <ExecutiveAnalytics columns={columns} onExport={exportCsv} /> : view === "timeline" ? <TimelineView columns={columns} onOpenCard={(card) => setDetailCardId(card.id)} /> : <DndContext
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
                onOpenDetails={(card) => setDetailCardId(card.id)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>}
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
      {builderOpen && <AiProjectBuilder onClose={() => setBuilderOpen(false)} onBuild={buildProject} />}
      {briefingOpen && <ExecutiveBriefing columns={columns} onClose={() => setBriefingOpen(false)} />}
      {notesOpen && <NotesDrawer notes={notes} onChange={setNotes} onClose={() => setNotesOpen(false)} onConvert={convertNoteToTask} />}
      {workspaceName && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"><form onSubmit={(event) => { event.preventDefault(); const name = workspaceName.trim(); if (name) { const workspace = { id: `workspace-${crypto.randomUUID()}`, name, columns: emptyWorkspaceColumns() }; setWorkspaces((current) => [...current, workspace]); setActiveWorkspaceId(workspace.id); } setWorkspaceName(""); }} className="w-full max-w-sm rounded-2xl border border-white/10 bg-white p-5 shadow-2xl dark:bg-slate-900"><label className="block text-sm font-bold">Create workspace<input autoFocus value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950" /></label><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setWorkspaceName("")} className="rounded-lg px-3 py-2 text-xs text-slate-500">Cancel</button><button className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">Create</button></div></form></div>}
      {detailCard && <CardDetailsDrawer card={detailCard} onClose={() => setDetailCardId(null)} onUpdate={updateSubtasks} />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onCreateTask={() => setModalState({ mode: "create", columnId: columns[0]?.id ?? "" })} onPopulateDemo={() => void handlePopulateDemo()} onToggleTheme={() => setTheme((current) => current === "daylight" ? "midnight" : "daylight")} onStartTimer={() => setTimerRunning(true)} />
      <footer className="mt-auto border-t border-slate-200/70 px-4 py-5 text-center text-[11px] font-medium tracking-wide text-slate-400 dark:border-white/[0.06] dark:text-slate-500">
        <span>© 2026 Vortex OS</span><span className="mx-2 text-slate-300 dark:text-slate-700">•</span>
        <a href="https://github.com/mrohankhan525" target="_blank" rel="noreferrer" className="group/footer inline-flex items-center gap-1.5 rounded-full p-px align-middle transition duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70">
          <span className="rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-400 p-px shadow-[0_0_14px_rgba(139,92,246,0.2)] transition-shadow group-hover/footer:shadow-[0_0_18px_rgba(139,92,246,0.4)] dark:from-cyan-400 dark:via-violet-400 dark:to-fuchsia-400">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm dark:bg-[#0b1020]">
              <span className="text-slate-500 dark:text-slate-400">Crafted by</span>
              <span className="bg-gradient-to-r from-cyan-600 via-violet-600 to-fuchsia-600 bg-clip-text text-sm font-bold text-transparent dark:from-cyan-300 dark:via-violet-300 dark:to-fuchsia-300">Mohammad Rohan</span>
              <BadgeCheck aria-hidden="true" className="h-4 w-4 text-violet-500 dark:text-cyan-300" />
            </span>
          </span>
        </a>
      </footer>
    </div>
  );
}

function emptyWorkspaceColumns(): Column[] {
  return INITIAL_COLUMNS.map((column) => ({ ...column, cards: [] }));
}

const DEMO_GUEST_COLUMNS: Column[] = [
  { id: "guest-backlog", title: "Backlog", accent: "slate", cards: [{ id: `guest-${crypto.randomUUID()}`, title: "Map onboarding journey", details: "Document the first-session flow and identify activation drop-offs.", assignee: "Maya Chen", priority: "medium", dueDate: "" }, { id: `guest-${crypto.randomUUID()}`, title: "Define API error contract", details: "Align error codes and response shapes across public endpoints.", assignee: "Jordan Lee", priority: "low", dueDate: "" }] },
  { id: "guest-todo", title: "To Do", accent: "indigo", cards: [{ id: `guest-${crypto.randomUUID()}`, title: "Add workspace invitations", details: "Build invite links with role selection and clear expiry states.", assignee: "Avery Patel", priority: "high", dueDate: "" }, { id: `guest-${crypto.randomUUID()}`, title: "Create billing settings page", details: "Show plan, renewal date, and a link to manage payment details.", assignee: "Sam Rivera", priority: "medium", dueDate: "" }] },
  { id: "guest-progress", title: "In Progress", accent: "amber", cards: [{ id: `guest-${crypto.randomUUID()}`, title: "Ship activity feed", details: "Record key workspace events and render a paginated timeline.", assignee: "Maya Chen", priority: "high", dueDate: "" }, { id: `guest-${crypto.randomUUID()}`, title: "Improve search indexing", details: "Index task titles and descriptions for fast cross-board search.", assignee: "Jordan Lee", priority: "medium", dueDate: "" }] },
  { id: "guest-review", title: "In Review", accent: "indigo", cards: [{ id: `guest-${crypto.randomUUID()}`, title: "Add keyboard navigation", details: "Review accessible shortcuts for moving between board columns.", assignee: "Avery Patel", priority: "low", dueDate: "" }] },
  { id: "guest-done", title: "Done", accent: "teal", cards: [{ id: `guest-${crypto.randomUUID()}`, title: "Set up CI checks", details: "Run lint, type checks, and unit tests on every pull request.", assignee: "Sam Rivera", priority: "low", dueDate: "" }] },
];

function Kpi({ icon, label, subtitle, value, tint, children }: { icon: React.ReactNode; label: string; subtitle: string; value: React.ReactNode; tint: "indigo" | "rose" | "emerald" | "cyan"; children?: React.ReactNode }) {
  const colors = { indigo: "bg-indigo-500/10 text-indigo-500 dark:bg-indigo-400/10 dark:text-indigo-300", rose: "bg-rose-500/10 text-rose-500 dark:bg-rose-400/10 dark:text-rose-300", emerald: "bg-emerald-500/10 text-emerald-500 dark:bg-emerald-400/10 dark:text-emerald-300", cyan: "bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-300" };
  const values = { indigo: "from-indigo-600 to-cyan-500 dark:from-indigo-200 dark:to-cyan-100", rose: "from-rose-600 to-amber-500 dark:from-rose-200 dark:to-amber-100", emerald: "from-emerald-600 to-cyan-500 dark:from-emerald-200 dark:to-cyan-100", cyan: "from-violet-600 to-cyan-500 dark:from-violet-200 dark:to-cyan-100" };
  return <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3.5 transition-colors hover:border-indigo-300/60 dark:border-white/[0.06] dark:bg-white/[0.035] dark:hover:border-white/[0.12]"><div className="flex items-center gap-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colors[tint]}`}>{icon}</span><span className="min-w-0"><span className="block text-[9px] font-bold tracking-[0.15em] text-slate-500 dark:text-slate-400">{label}</span><span className={`mt-0.5 block bg-gradient-to-r bg-clip-text text-xl font-black tracking-tight text-transparent tabular-nums ${values[tint]}`}>{value}</span><span className="mt-0.5 block truncate text-[10px] text-slate-500 dark:text-slate-500">{subtitle}</span></span></div>{children}</div>;
}
