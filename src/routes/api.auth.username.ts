import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";
import { db } from "@/lib/supabase.server";

/** Whether a username is free, for the sign-up form. */
export const Route = createFileRoute("/api/auth/username")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const u = (new URL(request.url).searchParams.get("u") ?? "").trim().toLowerCase();
        if (!/^[a-z0-9_.]{3,24}$/.test(u)) return json({ available: false, reason: "format" });
        const { data } = await db().from("profiles").select("id").eq("username", u).maybeSingle();
        return json({ available: !data });
      },
    },
  },
});
