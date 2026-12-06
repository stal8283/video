// Demo persistence in localStorage. Swap for a real backend (DB + auth provider) in production.
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Skill } from "@/lib/scoring";

export interface User {
  name: string;
  email: string;
  plan: "gratuit" | "essentiel" | "intensif" | "premium";
  planExpires?: string;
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

const USER_KEY = "tcfr:user";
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

export function useUser(): User | null {
  return useSyncExternalStore(subscribe, () => cached<User | null>(USER_KEY, null), () => null);
}
export function useAttempts(): Attempt[] {
  return useSyncExternalStore(subscribe, () => cached<Attempt[]>(ATTEMPTS_KEY, EMPTY), () => EMPTY);
}
export function useHydrated(): boolean {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export function signIn(user: User) {
  write(USER_KEY, user);
}
export function signOut() {
  write(USER_KEY, null);
}
export function setPlan(plan: User["plan"], days: number) {
  const u = read<User | null>(USER_KEY, null);
  if (!u) return;
  const expires = new Date(Date.now() + days * 86400000).toISOString();
  write(USER_KEY, { ...u, plan, planExpires: expires });
}
export function saveAttempt(a: Attempt) {
  write(ATTEMPTS_KEY, [a, ...read<Attempt[]>(ATTEMPTS_KEY, [])].slice(0, 200));
}

/** AI speaking simulations included per plan (cumulative). Demo rule until Whop memberships are wired. */
export const EO_ALLOWANCE: Record<User["plan"], number> = { gratuit: 1, essentiel: 3, intensif: 10, premium: 25 };

export function eoRemaining(user: User | null, attempts: Attempt[]): number {
  const allowance = EO_ALLOWANCE[user?.plan ?? "gratuit"];
  return allowance - attempts.filter((a) => a.skill === "eo").length;
}
