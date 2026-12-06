// Server-only: who may open which part of the content bank.
import { activeGrant } from "@/lib/account.server";
import { currentUser } from "@/lib/supabase.server";

/** The first dated series of each comprehension test is free; the others need an active plan. */
export const FREE_SERIES = "septembre-2026";

export async function viewer(): Promise<{ userId: string | null; paid: boolean }> {
  const user = await currentUser().catch(() => null);
  if (!user) return { userId: null, paid: false };
  const grant = await activeGrant(user.id).catch(() => null);
  return { userId: user.id, paid: Boolean(grant) };
}
