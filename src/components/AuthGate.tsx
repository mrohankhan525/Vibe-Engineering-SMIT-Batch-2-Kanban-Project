"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { KanbanBoard } from "./KanbanBoard";
import { VortexWordmark } from "./VortexMark";
import { AudioLines, BarChart3, BadgeCheck, Eye, EyeOff, LockKeyhole, Mail, Sparkles, Zap } from "lucide-react";

export function AuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    }).catch(() => {
      setMessage("Could not connect to Supabase. Check the project URL and key.");
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (guestMode) return <KanbanBoard guestMode onExitGuest={() => setGuestMode(false)} />;

  if (!supabase) {
    return (
      <main data-vortex-backdrop className="auth-landing relative flex min-h-screen flex-col overflow-hidden px-5 py-5 text-slate-100 sm:px-8 lg:px-12">
        <SpiderWebBackdrop />
        <LandingNav />
        <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <HeroShowcase onLaunch={() => setGuestMode(true)} />
          <section className="auth-glass spider-auth-card relative z-10 w-full max-w-md justify-self-center rounded-3xl p-7 sm:p-9">
            <VortexWordmark markClassName="h-11 w-11" />
            <h2 className="text-2xl font-bold tracking-tight text-white">Connect your workspace</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Add your Supabase project details to enable secure sign in and cloud sync.</p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4 text-xs leading-5 text-slate-300">
              Set <code className="font-semibold text-cyan-200">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-semibold text-cyan-200">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in <code>frontend/.env.local</code>, then restart the development server.
            </div>
          <button type="button" onClick={() => setGuestMode(true)} className="auth-cta mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5"><Zap className="h-4 w-4" />Experience Live Workspace</button>
          </section>
        </section>
        <CreatorCredit />
      </main>
    );
  }

  if (loading) {
    return <main className="p-10 text-center text-sm text-slate-500">Loading your workspace…</main>;
  }

  if (session) return <KanbanBoard userId={session.user.id} email={session.user.email ?? ""} />;

  async function submit(formData: FormData) {
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword({ email, password });
    setMessage(result.error?.message ?? (mode === "signup" ? "Check your email to confirm your account." : ""));
    setBusy(false);
  }

  return (
    <main data-vortex-backdrop className="auth-landing relative flex min-h-screen flex-col overflow-hidden px-5 py-5 text-slate-100 sm:px-8 lg:px-12">
      <SpiderWebBackdrop />
      <LandingNav />
      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <HeroShowcase onLaunch={() => setGuestMode(true)} />
        <form action={submit} className="auth-glass spider-auth-card relative z-10 w-full max-w-md justify-self-center rounded-3xl p-7 sm:p-9">
          <div className="mb-7">
            <div className="mb-5"><VortexWordmark markClassName="h-11 w-11" /></div>
            <h2 className="mt-2 text-2xl font-bold text-white">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{mode === "signin" ? "Enter your credentials to access your private command center." : "Create your credentials to access and save your private command center."}</p>
          </div>
          <label className="mb-4 block text-sm font-medium text-slate-200">Email
            <span className="relative mt-1.5 block"><Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className="w-full rounded-xl border border-white/10 bg-black/25 py-3 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/70 focus:ring-2 focus:ring-blue-400/20" /></span>
          </label>
          <label className="mb-5 block text-sm font-medium text-slate-200">Password
            <span className="relative mt-1.5 block"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input name="password" type={showPassword ? "text" : "password"} required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder="••••••••" className="w-full rounded-xl border border-white/10 bg-black/25 py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/70 focus:ring-2 focus:ring-blue-400/20" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 transition-colors hover:text-slate-200"><EyeOrEyeOff show={showPassword} /></button></span>
          </label>
          {message && <p role="status" className="mb-4 text-sm text-rose-300">{message}</p>}
          <button disabled={busy} className="auth-cta w-full rounded-xl px-4 py-3 font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60">
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
          <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }} className="mt-4 w-full text-sm font-medium text-slate-600 transition-colors hover:text-rose-300 dark:text-slate-300">
            {mode === "signin" ? "New to Vortex OS? Create an account" : "Already have an account? Sign in"}
          </button>
        </form>
      </section>
      <CreatorCredit />
    </main>
  );
}

function LandingNav() {
  return <header className="auth-nav relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between rounded-2xl px-4 py-3 sm:px-5">
    <a href="#top" className="flex items-center" aria-label="Vortex OS home"><VortexWordmark markClassName="h-11 w-11" /></a>
    <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-2 text-[11px] font-medium tracking-wide text-slate-300 sm:flex"><span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />System Online <span className="text-slate-600">•</span><span className="text-slate-400">AI Engine v2.4</span></div>
    <a href="https://github.com/mrohankhan525" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"><span className="text-slate-500">Crafted by</span> Mohammad Rohan <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" /></a>
  </header>;
}

function HeroShowcase({ onLaunch }: { onLaunch: () => void }) {
  return (
    <section id="top" className="relative z-10 mx-auto w-full max-w-2xl lg:mx-0">
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/15 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-slate-100/90">
          <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(239,68,68,0.8)]"/><i className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.8)]"/></span> BRAND NEW DAY <span className="text-slate-600">•</span> SPIDER-TECH OS v2.4
        </div>
        <h1 className="mt-5 max-w-xl text-5xl font-black leading-[1.02] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
          A Brand New Day.<br /><span className="bg-gradient-to-r from-[#EF4444] via-[#3B82F6] to-[#38BDF8] bg-clip-text text-transparent">Swing Into Focus.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
          Your AI-native Spider-Tech command center—engineered to turn complex missions into effortless daily momentum.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" onClick={onLaunch} className="auth-cta auth-shimmer inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-rose-400/60"><Zap className="h-4 w-4" />Experience Live Workspace</button>
          <span className="text-xs text-slate-500">No account needed to explore</span>
        </div>
        <div className="mt-8"><MiniBoardPreview /></div>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <FeaturePill icon={<Sparkles className="h-3.5 w-3.5" />} label="AI Project Builder" />
          <FeaturePill icon={<AudioLines className="h-3.5 w-3.5" />} label="Voice-to-Task" />
          <FeaturePill icon={<BarChart3 className="h-3.5 w-3.5" />} label="Real-Time Analytics" />
        </div>
      </div>
    </section>
  );
}

function MiniBoardPreview() {
  return <div className="auth-preview spider-hud relative overflow-hidden rounded-2xl border border-sky-200/15 p-4 sm:p-5" aria-label="Spider-Tech mission telemetry preview">
    <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
      <div className="flex items-center gap-2"><span className="flex gap-1"><i className="h-1.5 w-1.5 rounded-full bg-rose-400/80"/><i className="h-1.5 w-1.5 rounded-full bg-sky-300/80"/><i className="h-1.5 w-1.5 rounded-full bg-emerald-400/80"/></span><span className="ml-1 text-[10px] font-semibold text-slate-300">Product Launch</span></div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-2 py-1 text-[9px] font-semibold text-emerald-300"><span className="h-1 w-1 rounded-full bg-emerald-400"/>AI Co-Pilot Active</span>
    </div>
    <div className="grid grid-cols-3 gap-2.5 pt-3">
      <PreviewColumn title="TO DO" color="bg-violet-400" tasks={["Launch strategy", "Review pricing"]}/>
      <PreviewColumn title="IN PROGRESS" color="bg-cyan-400" tasks={["Product narrative", "Partner brief"]}/>
      <PreviewColumn title="DONE" color="bg-emerald-400" tasks={["Market research", "Core roadmap"]}/>
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
      <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-400/10 text-blue-200"><BarChart3 className="h-3.5 w-3.5"/></span><span className="text-[10px] text-slate-400">Completion velocity</span></div>
      <strong className="text-sm font-bold tracking-tight text-white">99.4% <span className="text-[9px] font-medium text-emerald-300">+12.8%</span></strong>
      <div className="hidden h-6 items-end gap-1 sm:flex" aria-hidden="true">{[35, 52, 42, 68, 55, 82, 70, 100].map((height, index) => <span key={index} className="w-1.5 rounded-t-sm bg-gradient-to-t from-rose-500/80 to-blue-300" style={{ height: `${height}%` }}/>)}</div>
    </div>
  </div>;
}

function PreviewColumn({ title, color, tasks }: { title: string; color: string; tasks: string[] }) {
  return <div className="min-w-0 rounded-xl border border-white/[0.06] bg-black/15 p-2">
    <div className="mb-2 flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${color}`}/><span className="truncate text-[8px] font-bold tracking-[0.12em] text-slate-400">{title}</span></div>
    <div className="space-y-1.5">{tasks.map((task, index) => <div key={task} className={`rounded-lg border border-white/[0.07] bg-white/[0.04] p-2 text-[9px] leading-3 text-slate-300 ${index === 0 ? "auth-preview-task" : ""}`}>{task}<div className="mt-1.5 h-1 w-8 rounded-full bg-gradient-to-r from-violet-400/70 to-cyan-400/70"/></div>)}</div>
  </div>;
}

function EyeOrEyeOff({ show }: { show: boolean }) {
  return show ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />;
}

function FeaturePill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300">{icon}{label}</span>;
}

function CreatorCredit() {
  return <footer className="relative z-10 mx-auto mt-8 w-full max-w-7xl border-t border-white/[0.07] pt-5 text-center">
    <a href="https://github.com/mrohankhan525" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2 text-xs font-medium text-slate-400 transition-colors hover:border-sky-300/25 hover:text-slate-200">Crafted by <span className="font-bold text-slate-200">Mohammad Rohan</span><BadgeCheck aria-hidden="true" className="h-3.5 w-3.5 text-sky-300"/></a>
  </footer>;
}

function SpiderWebBackdrop() {
  return <svg aria-hidden="true" className="spider-web-backdrop pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
    <g fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="170" cy="250" r="90"/><circle cx="170" cy="250" r="180"/><circle cx="170" cy="250" r="270"/><circle cx="170" cy="250" r="370"/>
      <path d="M170 250 0 0M170 250 170 0M170 250 420 0M170 250 620 40M170 250 920 100M170 250 1200 250M170 250 1100 560M170 250 800 800M170 250 420 800M170 250 0 650M170 250 0 300"/>
      <path d="M77 178Q170 195 263 178M4 106Q170 151 336 106M0 32Q170 104 370 37M5 324Q170 298 335 324M0 398Q170 345 370 396M0 475Q170 390 430 475"/>
    </g>
  </svg>;
}
