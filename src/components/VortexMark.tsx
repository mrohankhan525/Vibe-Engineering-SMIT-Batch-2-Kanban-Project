import { useId } from "react";

export function VortexMark({ className = "h-10 w-10" }: { className?: string }) {
  const gradientId = useId().replaceAll(":", "");
  const markGradient = `vortex-mark-gradient-${gradientId}`;
  const bladeGradient = `vortex-blade-gradient-${gradientId}`;
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={`${className} shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.24)]`}>
      <defs>
        <linearGradient id={markGradient} x1="7" y1="8" x2="57" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="0.52" stopColor="#818CF8" />
          <stop offset="1" stopColor="#C084FC" />
        </linearGradient>
        <linearGradient id={bladeGradient} x1="18" y1="16" x2="47" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E0F2FE" />
          <stop offset="0.48" stopColor="#A5B4FC" />
          <stop offset="1" stopColor="#C084FC" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="24" fill={`url(#${markGradient})`} fillOpacity="0.045" stroke={`url(#${markGradient})`} strokeOpacity="0.58" strokeWidth="1.35" />
      <ellipse cx="32" cy="32" rx="27" ry="10.5" transform="rotate(-42 32 32)" fill="none" stroke={`url(#${markGradient})`} strokeOpacity="0.68" strokeWidth="1.35" />
      <path d="m17 19 14 27 7-13-7-13 5-8 13 25-12 20h-7L12 22l5-3Z" fill={`url(#${markGradient})`} fillOpacity="0.14" stroke={`url(#${markGradient})`} strokeLinejoin="round" strokeWidth="1.25" />
      <path d="m22 19 10 20 10-20M27 28h10" fill="none" stroke={`url(#${bladeGradient})`} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.1" />
      <circle cx="52" cy="13" r="2.2" fill="#BAE6FD" />
    </svg>
  );
}

export function VortexWordmark({ markClassName = "h-10 w-10", className = "" }: { markClassName?: string; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <VortexMark className={markClassName} />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="bg-gradient-to-r from-slate-100 via-cyan-100 to-violet-200 bg-clip-text text-lg font-black tracking-tight text-transparent">Vortex OS</span>
          <span className="rounded-md border border-white/10 bg-white/[0.045] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide text-slate-400">v2.4</span>
        </div>
        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">Neural Executive Workspace</p>
      </div>
    </div>
  );
}
