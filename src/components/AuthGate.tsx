"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { KanbanBoard } from "./KanbanBoard";
import { VortexMark } from "./VortexMark";
import { AudioLines, BarChart3, Sparkles, Zap } from "lucide-react";

export function AuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [guestMode, setGuestMode] = useState(false);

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
      <main data-vortex-backdrop className="relative flex min-h-screen flex-col overflow-hidden px-6 py-8 text-slate-900 dark:text-slate-100 sm:px-10 lg:px-16">
        <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <HeroShowcase onLaunch={() => setGuestMode(true)} />
          <section className="relative z-10 w-full max-w-md justify-self-center rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-[0_28px_80px_-36px_rgba(15,23,42,0.35)] dark:border-white/10 dark:bg-[#0b1020]/90 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-cyan-300">Executive AI Command Center</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight">Connect your workspace</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Add your Supabase project details to enable secure sign in and cloud sync.</p>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Set <code className="font-semibold text-indigo-600 dark:text-cyan-300">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-semibold text-indigo-600 dark:text-cyan-300">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in <code>frontend/.env.local</code>, then restart the development server.
            </div>
            <button type="button" onClick={() => setGuestMode(true)} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-[0_10px_30px_-12px_rgba(99,102,241,0.65)] transition hover:-translate-y-0.5"><Zap className="h-4 w-4" />Launch Guest Demo</button>
          </section>
        </section>
        <CreatorCredit />
      </main>
    );
  }

  if (loading) {
    return <main className="p-10 text-center text-sm text-slate-500">Loading your workspace…</main>;
  }

  if (guestMode) return <KanbanBoard guestMode onExitGuest={() => setGuestMode(false)} />;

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
    <main data-vortex-backdrop className="relative flex min-h-screen flex-col overflow-hidden px-6 py-8 text-slate-900 dark:text-slate-100 sm:px-10 lg:px-16">
      <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <HeroShowcase onLaunch={() => setGuestMode(true)} />
        <form action={submit} className="relative z-10 w-full max-w-md justify-self-center rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-[0_28px_80px_-36px_rgba(15,23,42,0.35)] dark:border-white/10 dark:bg-[#0b1020]/90 sm:p-9">
          <div className="mb-7">
            <div className="mb-5 flex items-center gap-3">
              <VortexMark className="h-11 w-11" />
              <div><p className="text-lg font-bold tracking-tight">Vortex OS</p><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Executive AI Command Center</p></div>
            </div>
            <h2 className="mt-2 text-2xl font-bold">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{mode === "signin" ? "Sign in to open your private executive workspace." : "Create an account to save your workspace to the cloud."}</p>
          </div>
          <label className="mb-4 block text-sm font-medium">Email
            <input name="email" type="email" required autoComplete="email" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="mb-5 block text-sm font-medium">Password
            <input name="password" type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950" />
          </label>
          {message && <p role="status" className="mb-4 text-sm text-amber-700 dark:text-amber-300">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60">
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
          <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }} className="mt-4 w-full text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300">
            {mode === "signin" ? "New to Vortex OS? Create an account" : "Already have an account? Sign in"}
          </button>
        </form>
      </section>
      <CreatorCredit />
    </main>
  );
}

function HeroShowcase({ onLaunch }: { onLaunch: () => void }) {
  return (
    <section className="relative z-10 mx-auto w-full max-w-xl lg:mx-0">
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-12 h-56 w-56 rounded-full bg-cyan-400/10" />
      <div className="relative">
        <VortexMark className="mb-8 h-16 w-16" />
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/70 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-indigo-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-cyan-200">
          <Sparkles className="h-3.5 w-3.5" /> VORTEX OS <span className="text-slate-400">•</span> EXECUTIVE AI WORKSPACE
        </div>
        <h1 className="mt-6 max-w-xl text-5xl font-black leading-[1.04] tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
          Turn Vision <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent dark:from-cyan-300 dark:via-violet-300 dark:to-indigo-300">Into Execution.</span>
        </h1>
        <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
          Shape ambitious goals into clear work with the AI Project Builder, capture ideas with Voice-to-Task, and follow progress in real-time analytics.
        </p>
        <button type="button" onClick={onLaunch} className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-[0_12px_32px_-14px_rgba(99,102,241,0.65)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-14px_rgba(99,102,241,0.72)] focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 dark:focus:ring-offset-slate-950"><Zap className="h-4 w-4" />Launch Live Demo (No Sign Up)</button>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <FeaturePill icon={<Sparkles className="h-3.5 w-3.5" />} label="AI Project Builder" />
          <FeaturePill icon={<AudioLines className="h-3.5 w-3.5" />} label="Voice-to-Task" />
          <FeaturePill icon={<BarChart3 className="h-3.5 w-3.5" />} label="Real-Time Analytics" />
        </div>
      </div>
    </section>
  );
}

function FeaturePill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">{icon}{label}</span>;
}

function CreatorCredit() {
  return <footer className="mx-auto mt-8 w-full max-w-6xl border-t border-slate-200/70 pt-5 text-center dark:border-white/10">
    <a href="https://github.com/mrohankhan525" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/60 px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-200">Engineered &amp; Owned by <span className="font-bold text-slate-800 dark:text-white">Mohammad Rohan</span><span className="text-slate-400">•</span>SMIT Vibe Engineering</a>
  </footer>;
}