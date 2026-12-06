// Server-only: Whop sign-in (OAuth + PKCE), plan lookup and per-member usage counters.
// On Whop hosting the app's company key is attached to outbound Whop API requests automatically;
// calls made with the visitor's own token send `x-whop-inject-key: none`.
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { FREE_EO, PLANS, type PaidPlanId, type PlanId } from "@/lib/plans";

export const API_ORIGIN = () => process.env.WHOP_API_ORIGIN || "https://api.whop.com";
export const APP_ID = () => process.env.APP_ID || process.env.WHOP_APP_ID || "";
export const ACCOUNT_ID = () => process.env.WHOP_ACCOUNT_ID || "";

// ── Company-key API ──

export async function whopApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  // Under `whop apps dev` (or a local mock) a key comes from the environment.
  if (process.env.WHOP_API_KEY && !headers.has("authorization")) headers.set("authorization", `Bearer ${process.env.WHOP_API_KEY}`);
  const res = await fetch(`${API_ORIGIN()}/api/v1${path}`, { ...init, headers });
  if (!res.ok) throw new WhopError(res.status, await res.text().catch(() => ""));
  return (await res.json()) as T;
}

export class WhopError extends Error {
  constructor(
    public status: number,
    body: string,
  ) {
    super(`whop ${status}: ${body.slice(0, 200)}`);
  }
}

// ── Session cookies ──

const COOKIE = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

type Token = { access_token: string; refresh_token: string; expires_in: number };

export function writeSession(token: Token) {
  setCookie("wa", token.access_token, { ...COOKIE, maxAge: token.expires_in });
  setCookie("wr", token.refresh_token, { ...COOKIE, maxAge: 60 * 60 * 24 * 30 });
}

export function clearSession() {
  for (const name of ["wa", "wr"]) setCookie(name, "", { ...COOKIE, maxAge: 0 });
}

export async function exchangeToken(params: Record<string, string>): Promise<Token | null> {
  const res = await fetch(`${API_ORIGIN()}/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: APP_ID(), ...params }),
  });
  if (!res.ok) {
    console.error("[oauth] token request failed", res.status);
    return null;
  }
  return (await res.json()) as Token;
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getCookie("wr");
  if (!refreshToken) return null;
  const token = await exchangeToken({ grant_type: "refresh_token", refresh_token: refreshToken });
  if (!token) return null;
  writeSession(token);
  return token.access_token;
}

export interface WhopUser {
  sub: string;
  name?: string;
  preferred_username?: string;
  picture?: string;
  email?: string;
}

async function userinfo(accessToken: string): Promise<WhopUser | null> {
  const res = await fetch(`${API_ORIGIN()}/oauth/userinfo`, {
    headers: { Authorization: `Bearer ${accessToken}`, "x-whop-inject-key": "none" },
  });
  return res.ok ? ((await res.json()) as WhopUser) : null;
}

/** The signed-in visitor, or null. Refreshes once when the access token has expired. */
export async function currentUser(): Promise<WhopUser | null> {
  let accessToken = getCookie("wa");
  if (!accessToken) accessToken = (await refreshAccessToken()) ?? undefined;
  if (!accessToken) return null;
  const profile = await userinfo(accessToken);
  if (profile) return profile;
  const retried = await refreshAccessToken();
  return retried ? userinfo(retried) : null;
}

// ── Plans ──

interface Membership {
  id: string;
  status: string;
  product_id: string;
  expires_at: string | null;
  created_at: string;
}

const RANK: Record<PlanId, number> = { gratuit: 0, essentiel: 1, intensif: 2, premium: 3 };

export interface PlanState {
  plan: PlanId;
  membershipId: string | null;
  expiresAt: string | null;
}

/** The best active plan the user holds, from their Whop memberships. */
export async function planFor(userId: string): Promise<PlanState> {
  const q = new URLSearchParams({ account_id: ACCOUNT_ID(), user_id: userId, first: "50" });
  for (const p of PLANS) q.append("product_ids", p.productId);
  for (const s of ["active", "trialing", "completed"]) q.append("statuses", s);
  const { data } = await whopApi<{ data: Membership[] }>(`/memberships?${q}`);
  let best: PlanState = { plan: "gratuit", membershipId: null, expiresAt: null };
  const now = Date.now();
  for (const m of data) {
    if (m.expires_at && Date.parse(m.expires_at) <= now) continue;
    const plan = PLANS.find((p) => p.productId === m.product_id);
    if (plan && RANK[plan.id] > RANK[best.plan]) best = { plan: plan.id, membershipId: m.id, expiresAt: m.expires_at };
  }
  return best;
}

export async function isAdmin(userId: string): Promise<boolean> {
  try {
    const r = await whopApi<{ access_level: string }>(`/users/${userId}/access/${ACCOUNT_ID()}`);
    return r.access_level === "admin";
  } catch {
    return false;
  }
}

// ── Member record: holds the speaking-simulation counters in its metadata ──

interface Member {
  id: string;
  metadata?: Record<string, unknown> | null;
}

export async function memberFor(user: WhopUser): Promise<Member> {
  const q = new URLSearchParams({ account_id: ACCOUNT_ID(), first: "1" });
  q.append("user_ids", user.sub);
  const { data } = await whopApi<{ data: Member[] }>(`/members?${q}`);
  if (data[0]) return data[0];
  if (!user.email) throw new Error("no_email");
  return whopApi<Member>("/members", {
    method: "POST",
    body: JSON.stringify({ account_id: ACCOUNT_ID(), email: user.email, name: user.name }),
  });
}

export async function setMemberMetadata(memberId: string, metadata: Record<string, unknown>) {
  await whopApi(`/members/${memberId}`, { method: "PATCH", body: JSON.stringify({ metadata }) });
}

/** Counter key: one per membership period, so each new purchase starts from zero. */
export function usageKey(state: PlanState): string {
  return state.membershipId ? `eo_${state.membershipId}` : "eo_free";
}

export function allowanceFor(plan: PlanId): number {
  return plan === "gratuit" ? FREE_EO : (PLANS.find((p) => p.id === plan)?.eo ?? 0);
}

export interface Account {
  user: WhopUser;
  member: Member;
  state: PlanState;
  used: number;
  allowance: number;
}

export async function account(user: WhopUser): Promise<Account> {
  const [state, member] = await Promise.all([planFor(user.sub), memberFor(user)]);
  const used = Number(member.metadata?.[usageKey(state)] ?? 0) || 0;
  return { user, member, state, used, allowance: allowanceFor(state.plan) };
}

export type { PaidPlanId };
