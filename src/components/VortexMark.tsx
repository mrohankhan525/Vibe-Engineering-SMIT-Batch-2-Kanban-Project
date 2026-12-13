export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border border-cyan-400/30 bg-slate-950 ${className}`}>
      <img
        src="/vortex-logo.png"
        alt="Vortex OS"
        className="h-full w-full object-cover"
      />
      <span aria-hidden="true" className="vortex-logo-aura pointer-events-none absolute inset-0 rounded-xl" />
    </span>
  );
}

export const VortexMark = VortexLogo;

export function VortexWordmark({
  markClassName = "h-11 w-11",
  className = "",
  subtitle = "High Performance Automotive",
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
