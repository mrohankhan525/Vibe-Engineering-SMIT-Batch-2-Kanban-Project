"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { CardInput, CardPriority } from "@/lib/board";

const PRIORITY_OPTIONS: {
  value: CardPriority;
  label: string;
  activeClass: string;
}[] = [
  {
    value: "low",
    label: "Low",
    activeClass:
      "border-teal-500 bg-teal-50 text-teal-800 ring-1 ring-teal-500/30 dark:border-teal-400 dark:bg-teal-500/20 dark:text-teal-200",
  },
  {
    value: "medium",
    label: "Medium",
    activeClass:
      "border-indigo-500 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200",
  },
  {
    value: "high",
    label: "High",
    activeClass:
      "border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500/30 dark:border-amber-400 dark:bg-amber-500/20 dark:text-amber-200",
  },
];

interface CardModalProps {
  mode: "create" | "edit";
  columnTitle: string;
  initialValues?: CardInput;
  onClose: () => void;
  onSubmit: (input: CardInput) => void;
}

export function CardModal({
  mode,
  columnTitle,
  initialValues,
  onClose,
  onSubmit,
}: CardModalProps) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [details, setDetails] = useState(initialValues?.details ?? "");
  const [assignee, setAssignee] = useState(initialValues?.assignee ?? "");
  const [priority, setPriority] = useState<CardPriority>(
    initialValues?.priority ?? "medium"
  );
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? "");
  const [error, setError] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !assignee.trim()) {
      setError("Please enter both a card title and a responsible person.");
      return;
    }

    onSubmit({
      title,
      details,
      assignee,
      priority,
      dueDate,
    });
  };

  const isEdit = mode === "edit";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              id="card-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {isEdit
                ? `Edit card in ${columnTitle}`
                : `Add card to ${columnTitle}`}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Set the task details, owner, priority level, and optional due date.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="card-title-input"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="card-title-input"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Finalize API contract"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
            />
          </div>

          <div>
            <label
              htmlFor="card-details-input"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Details
            </label>
            <textarea
              id="card-details-input"
              rows={3}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Outline the scope or acceptance criteria"
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="card-assignee-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Responsible Person
              </label>
              <input
                id="card-assignee-input"
                type="text"
                value={assignee}
                onChange={(event) => {
                  setAssignee(event.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. Elena Vance"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
              />
            </div>

            <div>
              <label
                htmlFor="card-due-date-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Due Date (Optional)
              </label>
              <input
                id="card-due-date-input"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <span
              id="card-priority-label"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Priority
            </span>
            <div
              role="radiogroup"
              aria-labelledby="card-priority-label"
              className="grid grid-cols-3 gap-2"
            >
              {PRIORITY_OPTIONS.map((option) => {
                const selected = priority === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPriority(option.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                      selected
                        ? option.activeClass
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:focus:ring-offset-slate-900"
            >
              {isEdit ? "Save changes" : "Create card"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
