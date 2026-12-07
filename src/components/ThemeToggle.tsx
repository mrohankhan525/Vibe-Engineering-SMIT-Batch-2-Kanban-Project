"use client";

import { Moon, Sun, Zap } from "lucide-react";

export type ThemeMode = "amazing" | "daylight" | "midnight" | "cyber";

const THEMES: { id: ThemeMode; label: string; icon: typeof Sun; accent: string }[] = [
  { id: "amazing", label: "Amazing Spider-Man", icon: Moon, accent: "text-rose-400" },
  { id: "midnight", label: "Midnight Obsidian", icon: Moon, accent: "text-slate-300" },
  { id: "cyber", label: "Cyber Neon", icon: Zap, accent: "text-cyan-400" },
  { id: "daylight", label: "Daylight", icon: Sun, accent: "text-sky-600" },
];

interface ThemeToggleProps {
  theme: ThemeMode;
  onChange: (theme: ThemeMode) => void;
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-2.5 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      {(() => { const selected = THEMES.find((item) => item.id === theme) ?? THEMES[0]; const Icon = selected.icon; return <Icon className={`h-3.5 w-3.5 ${selected.accent}`} aria-hidden="true" />; })()}
      <span className="sr-only">Appearance</span>
      <select value={theme} onChange={(event) => onChange(event.target.value as ThemeMode)} aria-label="Choose workspace theme" className="w-[126px] bg-transparent text-slate-700 outline-none dark:text-slate-200">
        {THEMES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
  );
}
