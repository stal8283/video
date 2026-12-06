// Client state for the signed-in student. Everything lives on the server (Supabase, through
// the app's /api routes); this module caches it and notifies React.
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Skill } from "@/lib/scoring";
import type { PaidPlanId, PlanId } from "@/lib/plans";
import { browserClient } from "@/lib/supabase.browser";

export interface Payment {
  id: string;
  plan: PaidPlanId;
  amount_dzd: number;
  method: "baridimob" | "ccp";
  reference: string;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface User {
  id: string;
  username: string;
  name: string;
  email: string | null;
  provider: string;
  plan: PlanId;
  planExpires: string | null;
  eo: { used: number; allowance: number };
  payments: Payment[];
  admin: boolean;
  createdAt: string;
}

export interface Attempt {
  id: string;
  skill: Skill;
  epreuve: string;
  series: string;
  seriesTitle: string;
  score: number;
  correct: number;
  total: number;
  durationSec: number;
  date: string;
  answers: (number | null)[];
}

// ── Tiny external store ──

function store<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

// ── Session ──

type SessionState = { status: "loading" | "ready" | "error"; user: User | null; configured: boolean };
const LOADING: SessionState = { status: "loading", user: null, configured: true };
const session = store<SessionState>(LOADING);
let inflight: Promise<void> | null = null;

/** Re-reads the signed-in user, plan, allowance and payments from the server. */
export function refreshUser(): Promise<void> {
  inflight ??= fetch("/api/me", { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((d: { user: User | null; configured?: boolean }) => {
      session.set({ status: "ready", user: d.user, configured: d.configured !== false });
      if (d.user) void refreshAttempts();
      else attempts.set(EMPTY);
    })
    .catch(() => session.set({ status: "error", user: null, configured: true }))
    .finally(() => (inflight = null));
  return inflight;
}

function subscribeSession(l: () => void) {
  const off = session.subscribe(l);
  if (session.get().status === "loading" && !inflight) void refreshUser();
  return off;
}

export function useSession(): SessionState {
  return useSyncExternalStore(subscribeSession, session.get, () => LOADING);
}
export function useUser(): User | null {
  return useSession().user;
}

export function signInHref(next = "/tableau-de-bord"): string {
  return `/connexion?next=${encodeURIComponent(next)}`;
}

export async function signOut() {
  const sb = await browserClient();
  await sb?.auth.signOut().catch(() => {});
  session.set({ status: "ready", user: null, configured: true });
  attempts.set(EMPTY);
  window.location.href = "/";
}

// ── Practice history ──

const EMPTY: Attempt[] = [];
const attempts = store<Attempt[]>(EMPTY);

type AttemptRow = {
  id: string;
  skill: Skill;
  epreuve: string;
  series: string;
  series_title: string;
  score: number;
  correct: number;
  total: number;
  duration_sec: number;
  answers: (number | null)[];
  created_at: string;
};

export async function refreshAttempts() {
  const r = await fetch("/api/attempts").catch(() => null);
  if (!r?.ok) return;
  const { attempts: rows } = (await r.json()) as { attempts: AttemptRow[] };
  attempts.set(
    rows.map((a) => ({
      id: a.id,
      skill: a.skill,
      epreuve: a.epreuve,
      series: a.series,
      seriesTitle: a.series_title,
      score: a.score,
      correct: a.correct,
      total: a.total,
      durationSec: a.duration_sec,
      date: a.created_at,
      answers: a.answers,
    })),
  );
}

export function useAttempts(): Attempt[] {
  return useSyncExternalStore(attempts.subscribe, attempts.get, () => EMPTY);
}

/** Saves a finished test to the student's history. Shows it immediately, then syncs. */
export async function saveAttempt(a: Attempt): Promise<boolean> {
  attempts.set([a, ...attempts.get()]);
  const r = await fetch("/api/attempts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(a),
  }).catch(() => null);
  if (r?.ok) void refreshAttempts();
  return !!r?.ok;
}

export function useHydrated(): boolean {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export function eoRemaining(user: User | null): number {
  return user ? Math.max(0, user.eo.allowance - user.eo.used) : 0;
}
