// Account state comes from the server (Whop sign-in + memberships). Practice history stays in localStorage.
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Skill } from "@/lib/scoring";
import type { PlanId } from "@/lib/plans";

export interface User {
  id: string;
  name: string;
  email: string | null;
  picture: string | null;
  plan: PlanId;
  planExpires: string | null;
  eo: { used: number; allowance: number };
  pending: { plan?: PlanId; date: string }[];
  admin: boolean;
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

const ATTEMPTS_KEY = "tcfr:attempts";
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
  cache.clear();
  listeners.forEach((l) => l());
}

const cache = new Map<string, unknown>();
function cached<T>(key: string, fallback: T): T {
  if (!cache.has(key)) cache.set(key, read(key, fallback));
  return cache.get(key) as T;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = () => {
    cache.clear();
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: Attempt[] = [];

// ── Session (server) ──

type SessionState = { status: "loading" | "ready" | "error"; user: User | null };
let session: SessionState = { status: "loading", user: null };
let inflight: Promise<void> | null = null;
const sessionListeners = new Set<() => void>();
const SERVER_SESSION: SessionState = { status: "loading", user: null };

function setSession(next: SessionState) {
  session = next;
  sessionListeners.forEach((l) => l());
}

/** Re-reads the signed-in user, plan and allowance from the server. */
export function refreshUser(): Promise<void> {
  inflight ??= fetch("/api/me", { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((d: { user: User | null }) => setSession({ status: "ready", user: d.user }))
    .catch(() => setSession({ status: "error", user: null }))
    .finally(() => (inflight = null));
  return inflight;
}

function subscribeSession(l: () => void) {
  sessionListeners.add(l);
  if (session.status === "loading" && !inflight) void refreshUser();
  return () => sessionListeners.delete(l);
}

export function useSession(): SessionState {
  return useSyncExternalStore(subscribeSession, () => session, () => SERVER_SESSION);
}
export function useUser(): User | null {
  return useSession().user;
}

export function signInHref(next = "/tableau-de-bord"): string {
  return `/api/oauth/login?redirect_to=${encodeURIComponent(next)}`;
}
export async function signOut() {
  await fetch("/api/oauth/logout", { method: "POST" }).catch(() => {});
  setSession({ status: "ready", user: null });
  window.location.href = "/";
}

export function useAttempts(): Attempt[] {
  return useSyncExternalStore(subscribe, () => cached<Attempt[]>(ATTEMPTS_KEY, EMPTY), () => EMPTY);
}
export function useHydrated(): boolean {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export function saveAttempt(a: Attempt) {
  write(ATTEMPTS_KEY, [a, ...read<Attempt[]>(ATTEMPTS_KEY, [])].slice(0, 200));
}

export function eoRemaining(user: User | null): number {
  return user ? Math.max(0, user.eo.allowance - user.eo.used) : 0;
}
