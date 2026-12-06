// Server-only: one speaking simulation = one counted "exam pass". Starting a simulation spends
// one unit of the allowance and opens a 2-hour pass; the AI routes only answer inside a pass.
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { json } from "@/lib/eo/validate.server";
import { account, currentUser, memberFor, setMemberMetadata, usageKey } from "@/lib/whop.server";

const PASS_MS = 2 * 60 * 60 * 1000;
const COOKIE = "eo_exam";

export async function startExam(): Promise<Response> {
  const user = await currentUser();
  if (!user) return json({ error: "signed_out" }, 401);
  const acc = await account(user);
  if (acc.used >= acc.allowance) return json({ error: "no_sessions_left", used: acc.used, allowance: acc.allowance }, 402);

  const id = crypto.randomUUID();
  const expires = Date.now() + PASS_MS;
  await setMemberMetadata(acc.member.id, {
    ...(acc.member.metadata ?? {}),
    [usageKey(acc.state)]: acc.used + 1,
    eo_exam: `${id}|${expires}`,
  });
  setCookie(COOKIE, id, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/eo", maxAge: PASS_MS / 1000 });
  return json({ ok: true, used: acc.used + 1, allowance: acc.allowance });
}

/** Returns an error response when the caller has no open exam pass, otherwise null. */
export async function requireExamPass(): Promise<Response | null> {
  const id = getCookie(COOKIE);
  if (!id) return json({ error: "no_exam" }, 403);
  const user = await currentUser();
  if (!user) return json({ error: "signed_out" }, 401);
  const member = await memberFor(user);
  const [passId, expires] = String(member.metadata?.eo_exam ?? "").split("|");
  if (passId !== id || !(Number(expires) > Date.now())) return json({ error: "no_exam" }, 403);
  return null;
}
