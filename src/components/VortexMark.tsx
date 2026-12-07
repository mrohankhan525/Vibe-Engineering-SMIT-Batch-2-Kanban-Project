import { useId } from "react";

export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  const gradientId = useId().replaceAll(":", "");
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 42 42" className="h-full w-full p-[3px]">
        <defs>
          <linearGradient id={`vortex-blade-${gradientId}`} x1="5" y1="5" x2="37" y2="37" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--vortex-blade-start, #E62429)" />
            <stop offset="1" stopColor="var(--vortex-blade-end, #38BDF8)" />
          </linearGradient>
          <linearGradient id={`vortex-facet-${gradientId}`} x1="21" y1="6" x2="21" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" stopOpacity=".85" />
            <stop offset=".52" stopColor="white" stopOpacity=".12" />
            <stop offset="1" stopColor="#020617" stopOpacity=".5" />
          </linearGradient>
        </defs>
        <path d="M5 7 13 9 21 27 29 9 37 7 24 34 21 37 18 34Z" fill={`url(#vortex-blade-${gradientId})`} stroke="rgba(255,255,255,.68)" strokeWidth=".7" strokeLinejoin="round" />
        <path d="m5 7 8 2 8 18-5-4Z" fill={`url(#vortex-facet-${gradientId})`} opacity=".72" />
        <path d="m37 7-8 2-8 18 5-4Z" fill="#020617" opacity=".28" />
        <path d="M13 9 21 27 29 9" fill="none" stroke="white" strokeOpacity=".62" strokeWidth=".8" strokeLinejoin="round" />
        <path d="m18 34 3-7 3 7-3 3Z" fill={`url(#vortex-blade-${gradientId})`} stroke="white" strokeOpacity=".6" strokeWidth=".55" />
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
