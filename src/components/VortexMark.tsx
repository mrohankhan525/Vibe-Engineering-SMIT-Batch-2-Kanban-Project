export function VortexMark({ className = "h-10 w-10" }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className={`${className} shrink-0 drop-shadow-[0_0_16px_rgba(99,102,241,0.45)]`}>
    <defs><linearGradient id="vortex-mark-gradient" x1="4" y1="5" x2="44" y2="43" gradientUnits="userSpaceOnUse"><stop stopColor="#22d3ee"/><stop offset=".48" stopColor="#6366f1"/><stop offset="1" stopColor="#c084fc"/></linearGradient></defs>
    <path d="M24 3 44 14.5v19L24 45 4 33.5v-19L24 3Z" fill="url(#vortex-mark-gradient)" fillOpacity=".16" stroke="url(#vortex-mark-gradient)" strokeWidth="1.8"/>
    <path d="m14 16 10 17 10-17M17 23h14" fill="none" stroke="url(#vortex-mark-gradient)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4"/>
  </svg>;
}
