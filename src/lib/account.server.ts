// Server-only: a student's profile, active plan and speaking allowance.
import { FREE_EO, getPlan, RANK, type PlanId } from "@/lib/plans";
import { currentUser, db } from "@/lib/supabase.server";
import { json } from "@/lib/eo/validate.server";

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  role: "student" | "admin";
  eo_free_used: number;
  ee_free_used: number;
  exam_ee_used: number;
  exam_kind: "eo" | "mock" | null;
  eo_exam_id: string | null;
  eo_exam_expires: string | null;
  created_at: string;
}

export interface Grant {
  id: string;
  plan: Exclude<PlanId, "gratuit">;
  starts_at: string;
  expires_at: string;
  eo_used: number;
}

export async function profileOf(userId: string): Promise<Profile | null> {
  const { data, error } = await db().from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

/** The best plan grant that is active right now, if any. */
export async function activeGrant(userId: string): Promise<Grant | null> {
  const now = new Date().toISOString();
  const { data, error } = await db()
    .from("plan_grants")
    .select("id, plan, starts_at, expires_at, eo_used")
    .eq("user_id", userId)
    .lte("starts_at", now)
    .gt("expires_at", now);
  if (error) throw error;
  let best: Grant | null = null;
  for (const g of (data ?? []) as Grant[]) {
    if (!best || RANK[g.plan] > RANK[best.plan] || (g.plan === best.plan && g.expires_at > best.expires_at)) best = g;
  }
  return best;
}

export interface Allowance {
  plan: PlanId;
  expiresAt: string | null;
  used: number;
  allowance: number;
  grantId: string | null;
}

export function allowanceOf(profile: Profile, grant: Grant | null): Allowance {
  if (!grant) return { plan: "gratuit", expiresAt: null, used: profile.eo_free_used, allowance: FREE_EO, grantId: null };
  return { plan: grant.plan, expiresAt: grant.expires_at, used: grant.eo_used, allowance: getPlan(grant.plan)?.eo ?? 0, grantId: grant.id };
}

/** Signed-in user with a profile, or an error response to return as-is. */
export async function requireUser(): Promise<{ userId: string; email: string | null; profile: Profile } | Response> {
  const user = await currentUser();
  if (!user) return json({ error: "signed_out" }, 401);
  const profile = await profileOf(user.id);
  if (!profile) return json({ error: "signed_out" }, 401);
  return { userId: user.id, email: user.email ?? null, profile };
}

export async function requireAdmin(): Promise<{ userId: string; profile: Profile } | Response> {
  const r = await requireUser();
  if (r instanceof Response) return r;
  if (r.profile.role !== "admin") return json({ error: "forbidden" }, 403);
  return r;
}
