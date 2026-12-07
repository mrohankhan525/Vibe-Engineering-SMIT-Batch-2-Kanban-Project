import { useId } from "react";

export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  const gradientId = useId().replaceAll(":", "");
  const orbitId = `vortex-orbit-${gradientId}`;
  const bladeId = `vortex-blade-${gradientId}`;
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-amber-200/20 bg-gradient-to-br from-[#17130d] via-[#090a10] to-[#130d17] shadow-[0_8px_28px_-8px_rgba(245,158,11,0.23),inset_0_1px_rgba(255,255,255,0.16)] ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <linearGradient id={orbitId} x1="7" y1="8" x2="57" y2="56" gradientUnits="userSpaceOnUse"><stop stopColor="#FBBF24"/><stop offset=".48" stopColor="#38BDF8"/><stop offset="1" stopColor="#A855F7"/></linearGradient>
          <linearGradient id={bladeId} x1="17" y1="13" x2="49" y2="53" gradientUnits="userSpaceOnUse"><stop stopColor="#FEF3C7"/><stop offset=".42" stopColor="#F97316"/><stop offset="1" stopColor="#A855F7"/></linearGradient>
          <radialGradient id={`vortex-core-${gradientId}`}><stop stopColor="#fff"/><stop offset=".42" stopColor="#FDE68A"/><stop offset="1" stopColor="#F59E0B" stopOpacity="0"/></radialGradient>
        </defs>
        <circle cx="32" cy="32" r="21" fill={`url(#${orbitId})`} fillOpacity=".055"/>
        <circle cx="32" cy="32" r="26" fill="none" stroke={`url(#${orbitId})`} strokeWidth="1.15" strokeDasharray="2 4" className="vortex-orbit-spin"/>
        <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-42 32 32)" fill="none" stroke={`url(#${orbitId})`} strokeOpacity=".52" strokeWidth="1.1"/>
        <path d="m18 15 14 29 7-13-7-14 5-8 14 27-13 21h-7L12 19l6-4Z" fill={`url(#${orbitId})`} fillOpacity=".16" stroke={`url(#${orbitId})`} strokeOpacity=".8" strokeLinejoin="round" strokeWidth="1.1"/>
        <path d="m21 18 11 23 11-23M26 28h12" fill="none" stroke={`url(#${bladeId})`} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2"/>
        <path d="m27 35 5 8 5-8" fill="none" stroke="#38BDF8" strokeOpacity=".8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
        <circle cx="32" cy="32" r="8" fill={`url(#vortex-core-${gradientId})`} className="vortex-core-pulse"/>
        <path d="M32 24v16M24 32h16M26.5 26.5l11 11m0-11-11 11" stroke="#E0F2FE" strokeOpacity=".72" strokeWidth=".8"/>
        <circle cx="52" cy="12" r="1.7" fill="#E0F2FE"/>
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_100%,rgba(251,191,36,0.13),transparent_48%)]"/>
    </span>
  );
}

export const VortexMark = VortexLogo;

export function VortexWordmark({ markClassName = "h-11 w-11", className = "" }: { markClassName?: string; className?: string }) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <VortexLogo className={markClassName}/>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="whitespace-nowrap bg-gradient-to-r from-[#FFF8E7] via-[#FBBF24] to-[#F8FAFC] bg-clip-text text-lg font-black tracking-tight text-transparent">Vortex OS</span>
          <span className="rounded-md border border-amber-200/15 bg-amber-300/[0.045] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide text-amber-100/70">v2.4</span>
        </div>
        <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">Neural Executive Workspace</p>
      </div>
    </div>
  );
}
