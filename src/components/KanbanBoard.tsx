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
import { CalendarDays, CheckCircle2, Clock3, Command, Download, FileText, Layers, Mic, Pause, Play, RotateCcw, Search, Sparkles, Target, Users, X } from "lucide-react";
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
import { CraftedByBadge, VortexLogo, VortexWordmark } from "./VortexMark";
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

const STARTER_WORKSPACES = ["Rohan's Workspace", "Marketing Sprint", "Personal Goals"];

export function KanbanBoard({ userId, email = "", guestMode = false, onExitGuest }: KanbanBoardProps = {}) {
  const [theme, setTheme] = useState<ThemeMode>("amazing");
  const [themeReady, setThemeReady] = useState(false);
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
  const updateTheme = (nextTheme: ThemeMode) => {
    window.localStorage.setItem("vortex-theme-explicit", "true");
    setTheme(nextTheme);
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
    if (!themeReady) return;
    document.documentElement.classList.toggle("dark", theme !== "daylight");
    document.documentElement.dataset.theme = theme;
    if (typeof window !== "undefined") window.localStorage.setItem("cadence-theme", theme);
  }, [theme, themeReady]);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("cadence-theme");
    const hasExplicitTheme = window.localStorage.getItem("vortex-theme-explicit") === "true";
    if (hasExplicitTheme && savedTheme && ["daylight", "midnight", "cyber", "amazing"].includes(savedTheme)) setTheme(savedTheme as ThemeMode);
    else setTheme("amazing");
    setThemeReady(true);
    const savedWorkspaces = window.localStorage.getItem(`cadence-workspaces-${userId ?? "guest"}`) ?? window.localStorage.getItem("cadence-workspaces");
    if (savedWorkspaces) {
      try {
        const parsed = JSON.parse(savedWorkspaces) as WorkspaceBoard[];
        if (parsed.length) {
          const normalized = parsed.map((workspace, index) => index === 0 && workspace.name === "Product Launch" && (workspace.id === "workspace-0" || workspace.id === `workspace-${userId}-0`)
            ? { ...workspace, name: "Rohan's Workspace" }
            : workspace);
          setWorkspaces(normalized);
          setActiveWorkspaceId(normalized[0].id);
          return;
        }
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

  if (loading) return <SpiderBootScreen />;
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
      className={`${theme !== "daylight" ? "dark" : ""} relative isolate min-h-screen max-w-full overflow-x-hidden flex flex-col bg-transparent text-slate-900 transition-colors dark:text-slate-100`}
    >
      <div aria-hidden="true" className="vortex-cosmic-backdrop spider-tech-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
      <SpiderWorkspaceWeb />
      <SpiderEmblemWatermark />
      {guestMode && <div className="bg-gradient-to-r from-rose-600 via-blue-700 to-blue-600 px-4 py-2 text-center text-xs font-semibold text-white shadow-lg shadow-blue-500/20">Guest Preview Mode — Sign Up to Save to Cloud <button type="button" onClick={onExitGuest} className="ml-3 rounded-full bg-white/15 px-2.5 py-1 font-bold hover:bg-white/25">Sign up</button></div>}
      {saveToast && (
        <div role="status" className="fixed right-5 top-5 z-[70] max-w-sm rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm font-medium text-rose-700 shadow-xl dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-300">
          {saveToast}
        </div>
      )}
      <header className="sticky top-0 z-30 bg-transparent px-3 pt-3">
        <div className="mx-auto max-w-[1600px] overflow-visible rounded-2xl border border-slate-200/80 bg-white/85 px-3 py-3 shadow-[0_16px_45px_-34px_rgba(15,23,42,0.55)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#0A1124]/95 dark:shadow-[0_18px_50px_-32px_rgba(0,0,0,0.9)] sm:px-4">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 xl:flex-nowrap">
              <div className="flex min-w-0 items-center gap-3">
                <VortexWordmark markClassName="h-11 w-11" subtitle="Spider-Tech Command Center" />
                <CraftedByBadge />
              </div>
              <div role="group" aria-label="Workspace view" className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]">
                {([["board", "Board"], ["analytics", "Analytics"], ["timeline", "Timeline"]] as const).map(([id, label]) => <button key={id} type="button" onClick={() => setView(id)} aria-pressed={view === id} className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${view === id ? "bg-[#E62429] text-white shadow-sm shadow-red-950/30 dark:bg-[#E62429] dark:text-white" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"}`}>{label}</button>)}
              </div>
              <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 xl:flex-nowrap">
                <button type="button" onClick={() => setBriefingOpen(true)} className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-rose-300/35 bg-rose-50/70 px-2 py-2 text-[11px] font-semibold text-rose-800 transition hover:bg-rose-100 dark:border-rose-300/15 dark:bg-rose-400/[0.06] dark:text-rose-200 dark:hover:bg-rose-400/10"><Sparkles className="h-3.5 w-3.5"/>Briefing</button>
                <button type="button" onClick={() => setNotesOpen(true)} className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white/70 px-2 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.07]"><FileText className="h-3.5 w-3.5"/>Notes</button>
                <button type="button" onClick={() => setBuilderOpen(true)} className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-violet-300/40 bg-violet-50/70 px-2 py-2 text-[11px] font-bold text-violet-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-violet-300/15 dark:bg-violet-400/[0.06] dark:text-violet-200"><Sparkles className="h-3.5 w-3.5"/>Builder</button>
                <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Open command palette" className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white/70 px-2 py-2 text-[11px] font-semibold text-slate-500 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"><Command className="h-3.5 w-3.5"/><span>Ctrl K</span></button>
                <ThemeToggle theme={theme} onChange={updateTheme} />
                {(userId || guestMode) && <button type="button" onClick={() => guestMode ? onExitGuest?.() : void supabase?.auth.signOut()} className="shrink-0 rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]">{guestMode ? "Exit" : "Sign out"}</button>}
              </div>
          </div>
          <div className="my-3 border-t border-slate-200/70 dark:border-white/[0.07]"/>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 xl:flex-nowrap">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 px-2 py-1.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <select aria-label="Switch workspace" value={activeWorkspaceId} onChange={(event) => setActiveWorkspaceId(event.target.value)} className="max-w-36 bg-transparent text-xs font-semibold text-slate-700 outline-none dark:text-slate-200">
                    {(workspaces.length ? workspaces : [{ id: "default", name: "Rohan's Workspace" }]).map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}
                  </select>
                  <button type="button" aria-label="Create workspace" onClick={() => setWorkspaceName("New Workspace")} className="rounded-md px-1.5 text-sm font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-white/10">+</button>
                </div>
                <AmbientSoundStudio />
                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200/80 bg-white/70 px-1.5 py-1 text-xs shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                  <Clock3 className="mr-1 h-3.5 w-3.5 text-sky-400" />
                  <span className="min-w-[38px] font-mono font-semibold tabular-nums">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</span>
                  <button type="button" aria-label={timerRunning ? "Pause focus timer" : "Start focus timer"} onClick={() => setTimerRunning((running) => !running)} className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-white/10">{timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</button>
                  <button type="button" aria-label="Restart focus session" onClick={() => { setTimerRunning(false); setSecondsLeft(25 * 60); }} className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-white/10"><RotateCcw className="h-3.5 w-3.5" /></button>
                </div>
                <div role="group" aria-label="Quick focus filters" className="flex shrink-0 items-center rounded-xl border border-slate-200 bg-white/60 p-1 dark:border-white/10 dark:bg-white/[0.035]">
                  {([["all", "All"], ["high", "High"], ["mine", "Mine"]] as const).map(([id, label]) => <button key={id} type="button" title={id === "high" ? "High priority" : id === "mine" ? "My focus" : "All tasks"} onClick={() => setFocusFilter(id)} aria-pressed={focusFilter === id} className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold transition ${focusFilter === id ? "bg-[#E62429] text-white shadow-sm shadow-red-950/30 dark:bg-[#E62429] dark:text-white" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"}`}>{label}</button>)}
                </div>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 xl:justify-end">
                {!guestMode && email && <span className="hidden max-w-32 truncate text-[10px] text-slate-500 2xl:block" title={email}>{email}</span>}
                <div className="relative">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"/>
                  <input type="search" aria-label="Search cards" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search" className="w-28 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 sm:w-36"/>
                  {searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-3 w-3" aria-hidden="true"/></button>}
                </div>
                <div className="relative flex items-center"><Users aria-hidden="true" className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"/><select aria-label="Filter by responsible person" value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="max-w-32 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-7 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-200"><option value="all">All owners</option>{assignees.map((name) => <option key={name} value={name}>{name}</option>)}</select></div>
                {isFiltering && <button type="button" onClick={handleClearFilters} className="shrink-0 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-2.5 py-2 text-[10px] font-semibold text-rose-700 dark:text-rose-200">Reset</button>}
                <button type="button" onClick={startVoiceTask} aria-label={isListening ? "Listening for a task" : "Create task by voice"} className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${isListening ? "animate-pulse border-rose-400 bg-rose-500/10 text-rose-600" : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"}`}><Mic className="h-3.5 w-3.5"/>{isListening ? "Listening" : "Voice task"}</button>
                <button type="button" onClick={exportCsv} className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white/70 px-2 py-2 text-[11px] font-semibold text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"><Download className="h-3.5 w-3.5"/>Export CSV</button>
                <button type="button" onClick={() => void handlePopulateDemo()} disabled={demoBusy || totalCards > 0} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#E62429] px-2 py-2 text-[11px] font-semibold text-white shadow-lg shadow-red-600/25 transition hover:-translate-y-0.5 hover:bg-red-600 hover:shadow-red-500/35 disabled:cursor-not-allowed disabled:opacity-50"><Sparkles className="h-3.5 w-3.5"/>{demoBusy ? "Adding" : "Populate Demo"}</button>
              </div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-full flex-1 flex-col overflow-x-hidden px-4 py-6 sm:max-w-[1600px] sm:px-6">
        {voiceMessage && <p role="status" className="mb-3 text-xs text-rose-700 dark:text-rose-300">{voiceMessage}</p>}
        {celebration && <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center"><div className="animate-bounce rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-emerald-500/30">Task complete. Nice work!</div></div>}
        {view === "board" && <section aria-label="Project progress" className="mb-6 grid gap-3 rounded-3xl border border-slate-200/80 bg-white/75 p-4 shadow-sm backdrop-blur-2xl transition-all duration-300 sm:grid-cols-2 lg:grid-cols-4 dark:border-x-white/[0.07] dark:border-b-white/[0.04] dark:border-t-white/15 dark:bg-[#0A1124]/90 dark:backdrop-blur-2xl dark:shadow-[0_20px_80px_-35px_rgba(59,130,246,0.12)]">
          <Kpi icon={<Layers className="h-4 w-4" />} label="ACTIVE MISSIONS" subtitle="Across 5 execution stages" value={totalCards} tint="indigo" />
          <Kpi icon={<Target className="h-4 w-4" />} label="CRITICAL FOCUS" subtitle="Requires immediate attention" value={highPriorityTasks} tint="rose" />
          <Kpi icon={<CheckCircle2 className="h-4 w-4" />} label="SHIPPED & DONE" subtitle="Verified deliverables" value={`${completedTasks} / ${totalCards}`} tint="emerald" />
          <Kpi icon={<Clock3 className="h-4 w-4" />} label="VELOCITY SCORE" subtitle="Real-time execution momentum" value={`${completion}%`} tint="cyan"><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="vortex-progress h-full rounded-full bg-gradient-to-r from-red-500 via-rose-500 to-cyan-400 transition-[width] duration-700 ease-out" style={{ width: `${completion}%` }} /></div></Kpi>
        </section>}
        {demoMessage && <p role="status" className="mb-3 text-sm text-rose-700 dark:text-rose-300">{demoMessage}</p>}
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
      {workspaceName && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"><form onSubmit={(event) => { event.preventDefault(); const name = workspaceName.trim(); if (name) { const workspace = { id: `workspace-${crypto.randomUUID()}`, name, columns: emptyWorkspaceColumns() }; setWorkspaces((current) => [...current, workspace]); setActiveWorkspaceId(workspace.id); } setWorkspaceName(""); }} className="w-full max-w-sm rounded-2xl border border-white/10 bg-white p-5 shadow-2xl dark:bg-slate-900"><label className="block text-sm font-bold">Create workspace<input autoFocus value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950" /></label><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setWorkspaceName("")} className="rounded-lg px-3 py-2 text-xs text-slate-500">Cancel</button><button className="rounded-lg bg-gradient-to-r from-rose-600 to-blue-600 px-3 py-2 text-xs font-bold text-white">Create</button></div></form></div>}
      {detailCard && <CardDetailsDrawer card={detailCard} onClose={() => setDetailCardId(null)} onUpdate={updateSubtasks} />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onCreateTask={() => setModalState({ mode: "create", columnId: columns[0]?.id ?? "" })} onPopulateDemo={() => void handlePopulateDemo()} onToggleTheme={() => updateTheme(theme === "daylight" ? "amazing" : "daylight")} onStartTimer={() => setTimerRunning(true)} />
      <footer className="mt-auto border-t border-slate-200/70 px-4 py-5 text-center text-[11px] font-medium tracking-wide text-slate-400 dark:border-white/[0.06] dark:text-slate-500">
        <span>© 2026 Vortex OS</span><span className="mx-2 text-slate-300 dark:text-slate-700">•</span>
        <CraftedByBadge size="comfortable" />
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
  const colors = { indigo: "bg-rose-500/10 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300", rose: "bg-rose-500/10 text-rose-500 dark:bg-rose-400/10 dark:text-rose-300", emerald: "bg-emerald-500/10 text-emerald-500 dark:bg-emerald-400/10 dark:text-emerald-300", cyan: "bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-300" };
  const values = { indigo: "from-red-500 to-rose-600 dark:from-rose-200 dark:to-red-100", rose: "from-rose-600 to-red-500 dark:from-rose-200 dark:to-cyan-100", emerald: "from-emerald-600 to-cyan-500 dark:from-emerald-200 dark:to-cyan-100", cyan: "from-sky-600 to-cyan-500 dark:from-sky-100 dark:to-cyan-200" };
  return <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-sky-300/60 dark:border-x-white/[0.07] dark:border-b-white/[0.04] dark:border-t-white/15 dark:bg-[#0D214D]/85 dark:backdrop-blur-2xl dark:hover:border-red-400/40 dark:hover:shadow-[0_12px_32px_-8px_rgba(56,189,248,0.16)]"><div className="flex items-center gap-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colors[tint]}`}>{icon}</span><span className="min-w-0"><span className="block text-[9px] font-bold tracking-[0.15em] text-slate-500 dark:text-slate-400">{label}</span><span className={`spider-kpi-value mt-0.5 block bg-gradient-to-r bg-clip-text text-xl font-black tracking-tight text-transparent tabular-nums ${values[tint]}`}>{value}</span><span className="mt-0.5 block truncate text-[10px] text-slate-500 dark:text-slate-500">{subtitle}</span></span></div>{children}</div>;
}

function SpiderWorkspaceWeb() {
  const center = { x: 800, y: 500 };
  const rings = [120, 230, 350, 490, 650, 820];
  const spokes = Array.from({ length: 16 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 16;
    return `${center.x},${center.y} ${center.x + Math.cos(angle) * 1200},${center.y + Math.sin(angle) * 900}`;
  });
  return <svg aria-hidden="true" className="spider-web-workspace" viewBox="0 0 1600 1000" preserveAspectRatio="none">
    <g fill="none" stroke="rgba(255, 255, 255, 0.18)" strokeWidth="1.2" strokeLinejoin="round">
      {rings.map((radius) => <polygon key={radius} points={Array.from({ length: 8 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 8 - Math.PI / 8;
        return `${center.x + Math.cos(angle) * radius},${center.y + Math.sin(angle) * radius}`;
      }).join(" ")} />)}
      {spokes.map((points, index) => <polyline key={index} points={points} />)}
    </g>
  </svg>;
}

function SpiderEmblemWatermark() {
  return <svg aria-hidden="true" className="spider-emblem-watermark" viewBox="0 0 240 300" fill="none">
    <path d="M120 116 78 72 30 52 59 104 20 117 79 137 52 180 96 162M120 116 162 72 210 52 181 104 220 117 161 137 188 180 144 162M95 165 76 208 45 231 96 228 120 270 144 228 195 231 164 208 145 165" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M92 129Q120 111 148 129L142 167Q120 190 98 167Z" fill="currentColor"/><path d="M105 112Q120 91 135 112L131 128H109Z" fill="currentColor"/>
  </svg>;
}

export function SpiderBootScreen() {
  return <main role="status" aria-live="polite" className="spider-boot-screen relative flex min-h-screen items-center justify-center overflow-hidden px-5 text-white">
    <SpiderBootWeb />
    <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
      <div className="spider-boot-orbit relative mb-8 grid h-28 w-28 place-items-center rounded-full">
        <span aria-hidden="true" className="spider-boot-ring spider-boot-ring-red absolute inset-0 rounded-full" />
        <span aria-hidden="true" className="spider-boot-ring spider-boot-ring-blue absolute inset-2 rounded-full" />
        <span aria-hidden="true" className="spider-boot-radar-ping animate-ping absolute inset-1 rounded-full" />
        <svg aria-hidden="true" viewBox="0 0 100 100" className="spider-boot-crosshair absolute inset-0 h-full w-full">
          <g fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth=".8"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="26"/><path d="M50 4v92M4 50h92M18 18l64 64m0-64L18 82M33 5l34 90m0-90L33 95M5 33l90 34m-90 0 90-34"/></g>
        </svg>
        <VortexLogo className="relative z-10 h-16 w-16 rounded-[1.25rem]" />
      </div>
      <p className="font-mono text-[11px] font-semibold tracking-[0.13em] text-slate-200 sm:text-xs">INITIALIZING SPIDER-TECH OS • LOADING ROHAN&apos;S WORKSPACE...</p>
      <div className="spider-boot-track mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10"><span className="spider-boot-laser block h-full w-2/5 rounded-full" /></div>
      <span className="mt-3 font-mono text-[9px] tracking-[0.22em] text-slate-500">SECURE MISSION LINK</span>
    </div>
  </main>;
}

function SpiderBootWeb() {
  const center = { x: 500, y: 500 };
  const rings = [90, 170, 260, 365, 475, 590];
  const spokes = Array.from({ length: 16 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 16;
    return `${center.x},${center.y} ${center.x + Math.cos(angle) * 850},${center.y + Math.sin(angle) * 850}`;
  });
  return <svg aria-hidden="true" className="spider-boot-web absolute inset-0 h-full w-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
    <g fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinejoin="round">
      {rings.map((radius) => <polygon key={radius} points={Array.from({ length: 8 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 8 - Math.PI / 8;
        return `${center.x + Math.cos(angle) * radius},${center.y + Math.sin(angle) * radius}`;
      }).join(" ")} />)}
      {spokes.map((points, index) => <polyline key={index} points={points} />)}
    </g>
  </svg>;
}
