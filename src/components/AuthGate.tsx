"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { KanbanBoard } from "./KanbanBoard";
import { VortexMark } from "./VortexMark";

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

  if (!supabase) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold tracking-[0.22em] text-indigo-500">VORTEX OS</p>
          <h1 className="mt-2 text-xl font-bold">Connect Supabase to continue</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to frontend/.env.local, then restart the development server.
          </p>
          <button type="button" onClick={() => setGuestMode(true)} className="mt-6 w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition hover:-translate-y-0.5">⚡ Launch Live Demo (No Sign Up)</button>
        </section>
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
      <main data-vortex-backdrop className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-6 dark:bg-slate-950">
      <form action={submit} className="relative z-10 w-full max-w-md rounded-3xl border border-white/70 bg-white/70 p-8 shadow-[0_32px_100px_-35px_rgba(15,23,42,0.4)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/65 dark:shadow-[0_32px_100px_-35px_rgba(0,0,0,0.8)]">
        <div className="mb-7">
          <div className="mb-5 flex items-center gap-3">
            <VortexMark className="h-12 w-12" />
            <div><p className="text-lg font-bold tracking-tight">Vortex OS</p><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Executive AI Command Center</p></div>
          </div>
          <h1 className="mt-2 text-2xl font-bold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in to open your private executive workspace.</p>
        </div>
        <button type="button" onClick={() => setGuestMode(true)} className="mb-6 w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition hover:-translate-y-0.5 hover:shadow-orange-500/50 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2">
          ⚡ Launch Live Demo (No Sign Up)
        </button>
        <label className="mb-4 block text-sm font-medium">Email
          <input name="email" type="email" required autoComplete="email" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950" />
        </label>
        <label className="mb-5 block text-sm font-medium">Password
          <input name="password" type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950" />
        </label>
        {message && <p role="status" className="mb-4 text-sm text-amber-700 dark:text-amber-300">{message}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
        <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }} className="mt-4 w-full text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300">
          {mode === "signin" ? "New to Vortex OS? Create an account" : "Already have an account? Sign in"}
        </button>
        <p className="mt-6 border-t border-slate-200/70 pt-4 text-center text-[10px] font-medium tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
          Engineered &amp; Owned by Mohammad Rohan <span className="mx-1">•</span> SMIT Vibe Engineering
        </p>
      </form>
    </main>
  );
}

