import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";
import { authClient, db } from "@/lib/supabase.server";

/**
 * Password sign-in with a username (email sign-in happens directly in the browser).
 * The username is resolved to its email here so emails are never exposed to the browser.
 */
export const Route = createFileRoute("/api/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => null)) as { username?: unknown; password?: unknown } | null;
        const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
        const password = typeof body?.password === "string" ? body.password : "";
        if (!/^[a-z0-9_.]{3,24}$/.test(username) || password.length < 1 || password.length > 128) {
          return json({ error: "invalid_credentials" }, 400);
        }
        const { data: profile } = await db().from("profiles").select("id").eq("username", username).maybeSingle();
        const email = profile ? (await db().auth.admin.getUserById(profile.id)).data.user?.email : undefined;
        // Same answer for an unknown username and a wrong password.
        if (!email) return json({ error: "invalid_credentials" }, 400);
        const { error } = await authClient().auth.signInWithPassword({ email, password });
        if (error) {
          const code = error.code === "email_not_confirmed" ? "email_not_confirmed" : error.status === 429 ? "rate_limited" : "invalid_credentials";
          return json({ error: code }, error.status === 429 ? 429 : 400);
        }
        return json({ ok: true });
      },
    },
  },
});
