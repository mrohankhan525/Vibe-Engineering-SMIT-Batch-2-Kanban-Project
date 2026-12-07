import { useId } from "react";

export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  const gradientId = useId().replaceAll(":", "");
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl border ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
        <defs><linearGradient id={`vortex-blade-${gradientId}`} x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse"><stop stopColor="var(--vortex-blade-start, #E62429)"/><stop offset="1" stopColor="var(--vortex-blade-end, #38BDF8)"/></linearGradient><radialGradient id={`vortex-core-${gradientId}`}><stop stopColor="white"/><stop offset=".35" stopColor="var(--vortex-blade-end, #38BDF8)"/><stop offset="1" stopColor="var(--vortex-blade-end, #38BDF8)" stopOpacity="0"/></radialGradient></defs>
        <g fill={`url(#vortex-blade-${gradientId})`} stroke="rgba(255,255,255,.35)" strokeWidth=".7" strokeLinejoin="round">
          <path d="M31 7C42 8 51 16 53 27c1 7-3 13-10 17 2-8-1-15-7-18-6-3-13-1-18 5-2-10 3-20 13-24Z"/>
          <path d="M57 31C56 42 48 51 37 53c-7 1-13-3-17-10 8 2 15-1 18-7 3-6 1-13-5-18 10-2 20 3 24 13Z"/>
          <path d="M33 57C22 56 13 48 11 37c-1-7 3-13 10-17-2 8 1 15 7 18 6 3 13 1 18-5 2 10-3 20-13 24Z"/>
          <path d="M7 33C8 22 16 13 27 11c7-1 13 3 17 10-8-2-15 1-18 7-3 6-1 13 5 18-10 2-20-3-24-13Z"/>
        </g>
        <circle cx="32" cy="32" r="7.5" fill={`url(#vortex-core-${gradientId})`} className="vortex-core-pulse"/>
        <circle cx="32" cy="32" r="2.1" fill="white"/>
      </svg>
      <span aria-hidden="true" className="vortex-logo-aura pointer-events-none absolute inset-0 rounded-2xl"/>
    </span>
  );
}

export const VortexMark = VortexLogo;

export function VortexWordmark({ markClassName = "h-11 w-11", className = "", subtitle = "Neural Executive Workspace" }: { markClassName?: string; className?: string; subtitle?: string }) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <VortexLogo className={markClassName}/>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="vortex-wordmark-title whitespace-nowrap bg-clip-text text-lg font-black tracking-tight text-transparent">Vortex OS</span>
          <span className="vortex-version-badge rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide">v2.4</span>
        </div>
        <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">{subtitle}</p>
      </div>
    </div>
  );
}

export function CraftedByBadge({ size = "compact", className = "" }: { size?: "compact" | "comfortable"; className?: string }) {
  const sizing = size === "comfortable" ? "gap-2 px-4 py-2 text-xs" : "gap-1.5 px-2.5 py-1.5 text-[10px]";
  return <a href="https://github.com/mrohankhan525" target="_blank" rel="noreferrer" className={`spider-signature-badge inline-flex shrink-0 items-center rounded-full font-semibold transition duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/70 ${sizing} ${className}`}>
    <SpiderBadgeMark />
    <span className="text-slate-300">Crafted by</span>
    <span className="bg-gradient-to-r from-white via-white to-cyan-300 bg-clip-text font-extrabold text-transparent">Mohammad Rohan</span>
  </a>;
}

function SpiderBadgeMark() {
  return <svg aria-hidden="true" viewBox="0 0 32 32" className="h-4 w-4 shrink-0 drop-shadow-[0_0_6px_rgba(37,99,235,0.75)]">
    <path d="M16 13 10 7 3 4l4 7-5 2 7 3-3 6 6-3M16 13l6-6 7-3-4 7 5 2-7 3 3 6-6-3M12 20l-3 6-5 3 7-1 5 4 5-4 7 1-4-3-3-6" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M12 14q4-3 8 0l-1 5q-3 3-6 0zM14 11q2-3 4 0v3h-4z" fill="#EF4444"/>
  </svg>;
}
