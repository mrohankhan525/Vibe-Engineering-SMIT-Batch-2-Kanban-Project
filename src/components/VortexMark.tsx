import { useId } from "react";

export function VortexLogo({ className = "h-11 w-11" }: { className?: string }) {
  const gradientId = useId().replaceAll(":", "");
  const orbitId = `vortex-orbit-${gradientId}`;
  const bladeId = `vortex-blade-${gradientId}`;
  return (
    <span className={`vortex-logo relative inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-slate-200/25 bg-gradient-to-br from-[#111d36] via-[#080d1c] to-[#111b32] shadow-[0_8px_28px_-8px_rgba(59,130,246,0.24),inset_0_1px_rgba(255,255,255,0.16)] ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <linearGradient id={orbitId} x1="7" y1="8" x2="57" y2="56" gradientUnits="userSpaceOnUse"><stop stopColor="#CBD5E1"/><stop offset=".52" stopColor="#3B82F6"/><stop offset="1" stopColor="#CBD5E1"/></linearGradient>
          <linearGradient id={bladeId} x1="17" y1="13" x2="49" y2="53" gradientUnits="userSpaceOnUse"><stop stopColor="#F87171"/><stop offset=".5" stopColor="#EF4444"/><stop offset="1" stopColor="#3B82F6"/></linearGradient>
          <radialGradient id={`vortex-core-${gradientId}`}><stop stopColor="#fff"/><stop offset=".42" stopColor="#93C5FD"/><stop offset="1" stopColor="#3B82F6" stopOpacity="0"/></radialGradient>
        </defs>
        <circle cx="32" cy="32" r="21" fill={`url(#${orbitId})`} fillOpacity=".055"/>
        <circle cx="32" cy="32" r="26" fill="none" stroke={`url(#${orbitId})`} strokeWidth="1.15" strokeDasharray="2 4" className="vortex-orbit-spin"/>
        <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-42 32 32)" fill="none" stroke={`url(#${orbitId})`} strokeOpacity=".52" strokeWidth="1.1"/>
        <circle cx="32" cy="32" r="18" fill="none" stroke="#CBD5E1" strokeOpacity=".22" strokeWidth=".55"/>
        <circle cx="32" cy="32" r="11" fill="none" stroke="#CBD5E1" strokeOpacity=".16" strokeWidth=".5"/>
        <path d="M32 6v52M6 32h52M13.6 13.6l36.8 36.8m0-36.8L13.6 50.4" fill="none" stroke="#CBD5E1" strokeOpacity=".17" strokeWidth=".55"/>
        <path d="m18 15 14 29 7-13-7-14 5-8 14 27-13 21h-7L12 19l6-4Z" fill={`url(#${orbitId})`} fillOpacity=".16" stroke={`url(#${orbitId})`} strokeOpacity=".8" strokeLinejoin="round" strokeWidth="1.1"/>
        <path d="m21 18 11 23 11-23M26 28h12" fill="none" stroke={`url(#${bladeId})`} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2"/>
        <path d="m27 35 5 8 5-8" fill="none" stroke="#3B82F6" strokeOpacity=".92" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
        <circle cx="32" cy="32" r="8" fill={`url(#vortex-core-${gradientId})`} className="vortex-core-pulse"/>
        <path d="M32 24v16M24 32h16M26.5 26.5l11 11m0-11-11 11" stroke="#E0F2FE" strokeOpacity=".72" strokeWidth=".8"/>
        <circle cx="52" cy="12" r="1.7" fill="#E0F2FE"/>
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_100%,rgba(59,130,246,0.16),transparent_48%)]"/>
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
          <span className="whitespace-nowrap bg-gradient-to-r from-white via-slate-200 to-sky-100 bg-clip-text text-lg font-black tracking-tight text-transparent">Vortex OS</span>
          <span className="rounded-md border border-sky-200/15 bg-sky-300/[0.045] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide text-sky-100/70">v2.4</span>
        </div>
        <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">Neural Executive Workspace</p>
      </div>
    </div>
  );
}
