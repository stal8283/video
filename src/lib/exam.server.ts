// Server-only: one speaking simulation = one counted "exam pass". Starting a simulation spends
// one unit of the allowance and opens a 2-hour pass; the AI routes only answer inside a pass.
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { activeGrant, allowanceOf, profileOf, requireUser } from "@/lib/account.server";
import { json } from "@/lib/eo/validate.server";
import { currentUser, db } from "@/lib/supabase.server";

const PASS_MS = 2 * 60 * 60 * 1000;
const COOKIE = "eo_exam";

export async function startExam(): Promise<Response> {
  const me = await requireUser();
  if (me instanceof Response) return me;
  const grant = await activeGrant(me.userId);
  const a = allowanceOf(me.profile, grant);
  if (a.used >= a.allowance) return json({ error: "no_sessions_left", used: a.used, allowance: a.allowance }, 402);

  // Compare-and-set on the counter, so two tabs can't spend the same session twice.
  const spent = grant
    ? await db().from("plan_grants").update({ eo_used: a.used + 1 }).eq("id", grant.id).eq("eo_used", a.used).select("id")
    : await db().from("profiles").update({ eo_free_used: a.used + 1 }).eq("id", me.userId).eq("eo_free_used", a.used).select("id");
  if (spent.error) throw spent.error;
  if (!spent.data?.length) return json({ error: "busy" }, 409);

  const id = crypto.randomUUID();
  const { error } = await db()
    .from("profiles")
    .update({ eo_exam_id: id, eo_exam_expires: new Date(Date.now() + PASS_MS).toISOString() })
    .eq("id", me.userId);
  if (error) throw error;
  setCookie(COOKIE, id, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/eo", maxAge: PASS_MS / 1000 });
  return json({ ok: true, used: a.used + 1, allowance: a.allowance });
}

/** The student holding an open exam pass, or an error response to return as-is. */
export async function examPassUser(): Promise<{ userId: string } | Response> {
  const id = getCookie(COOKIE);
  if (!id) return json({ error: "no_exam" }, 403);
  const user = await currentUser();
  if (!user) return json({ error: "signed_out" }, 401);
  const profile = await profileOf(user.id);
  if (!profile || profile.eo_exam_id !== id || !profile.eo_exam_expires || Date.parse(profile.eo_exam_expires) <= Date.now()) {
    return json({ error: "no_exam" }, 403);
  }
  return { userId: user.id };
}

/** Returns an error response when the caller has no open exam pass, otherwise null. */
export async function requireExamPass(): Promise<Response | null> {
  const r = await examPassUser();
  return r instanceof Response ? r : null;
}

/** Ends the pass once the simulation has been graded, so one pass gives one graded attempt. */
export async function closeExamPass(userId: string): Promise<void> {
  await db().from("profiles").update({ eo_exam_id: null, eo_exam_expires: null }).eq("id", userId);
}
