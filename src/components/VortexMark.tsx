export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-sky-200/30 bg-gradient-to-br from-[#122A5F] via-[#0A193A] to-[#07132D] shadow-[0_8px_28px_-8px_rgba(37,99,235,0.42),inset_0_1px_rgba(255,255,255,0.2)] ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
        <g fill="none" stroke="#38BDF8" strokeOpacity=".42" strokeWidth=".65">
          <polygon points="32,9 48,16 55,32 48,48 32,55 16,48 9,32 16,16"/>
          <polygon points="32,17 42,21 47,32 42,43 32,47 22,43 17,32 22,21"/>
          <path d="M32 7v50M7 32h50M14.3 14.3l35.4 35.4m0-35.4L14.3 49.7M22.4 9.7l19.2 44.6m0-44.6L22.4 54.3M9.7 22.4l44.6 19.2m-44.6 0 44.6-19.2"/>
        </g>
        <g fill="none" strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2.1">
          <path d="m27 25-5-5-8-2-5-6M25 29l-8-3-8 2-5-3M25 34l-8 1-7 5-6 1M27 39l-5 6-7 3-3 6" stroke="#FFFFFF"/>
          <path d="m37 25 5-5 8-2 5-6M39 29l8-3 8 2 5-3M39 34l8 1 7 5 6 1M37 39l5 6 7 3 3 6" stroke="#38BDF8"/>
        </g>
        <path d="m32 21 7 8-7 6-7-6 7-8Z" fill="#E62429" stroke="#FFFFFF" strokeWidth=".9"/>
        <path d="m32 34 8 9-8 12-8-12 8-9Z" fill="#E62429" stroke="#FFFFFF" strokeWidth=".9"/>
        <path d="m32 24 2 5-2 4-2-4 2-5Z" fill="#FFFFFF"/>
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_50%,rgba(230,36,41,0.2),transparent_52%)]"/>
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
          <span className="whitespace-nowrap bg-gradient-to-r from-white via-white to-[#EF4444] bg-clip-text text-lg font-black tracking-tight text-transparent drop-shadow-[0_0_10px_rgba(230,36,41,0.2)]">Vortex OS</span>
          <span className="rounded-md border border-blue-400/30 bg-[#2563EB]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide text-blue-200 shadow-[0_0_10px_rgba(37,99,235,0.22)]">v2.4</span>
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
