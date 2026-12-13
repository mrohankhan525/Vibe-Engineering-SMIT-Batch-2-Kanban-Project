export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border border-cyan-400/40 bg-slate-950 shadow-[0_0_15px_rgba(56,189,248,0.3)] ${className}`}>
      <svg viewBox="0 0 48 48" className="h-full w-full p-1" fill="none" xmlns="http://w3.org">
        <defs>
          <linearGradient id="vortexMetalLeft" x1="6" y1="8" x2="24" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="vortexMetalRight" x1="42" y1="8" x2="24" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="50%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
          <linearGradient id="vortexCore" x1="24" y1="12" x2="24" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
        </defs>
        <path d="M5 10L15 12L24 33L21 40L5 10Z" fill="url(#vortexMetalLeft)" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.7" />
        <path d="M43 10L33 12L24 33L27 40L43 10Z" fill="url(#vortexMetalRight)" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.7" />
        <path d="M16 14L24 31L32 14L24 22L16 14Z" fill="url(#vortexCore)" opacity="0.9" />
        <path d="M21 40L24 33L27 40L24 44L21 40Z" fill="#38BDF8" />
      </svg>
    </span>
  );
}

export const VortexMark = VortexLogo;

export function VortexWordmark({
  markClassName = "h-11 w-11",
  className = "",
  subtitle = "VORTEX OS COMMAND CENTER",
}: {
  markClassName?: string;
  className?: string;
  subtitle?: string;
}) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <VortexLogo className={markClassName} />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="vortex-wordmark-title whitespace-nowrap bg-clip-text text-lg font-black tracking-tight text-transparent">
            Vortex OS
          </span>
          <span className="vortex-version-badge rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide">
            v2.4
          </span>
        </div>
        <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

export function CraftedByBadge({
  size = "compact",
  className = "",
}: {
  size?: "compact" | "comfortable";
  className?: string;
}) {
  const sizing = size === "comfortable" ? "gap-2 px-4 py-2 text-xs" : "gap-1.5 px-3 py-1 text-[11px]";
  return (
    <a
      href="https://github.com"
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center rounded-full border border-cyan-400/30 bg-slate-900/80 font-medium shadow-sm transition hover:border-cyan-400/60 ${sizing} ${className}`}
    >
      <CrownBadgeMark />
      <span className="text-slate-300">Owned &amp; Built by</span>
      <span className="bg-gradient-to-r from-white via-white to-cyan-300 bg-clip-text font-semibold text-transparent">
        Mohammad Rohan
      </span>
    </a>
  );
}

function CrownBadgeMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-amber-400" fill="currentColor">
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" />
    </svg>
  );
}
