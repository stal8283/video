import { createFileRoute } from "@tanstack/react-router";
import type { EmailOtpType } from "@supabase/supabase-js";
import { authClient } from "@/lib/supabase.server";

const redirect = (to: string) => new Response(null, { status: 302, headers: { Location: to } });
const safe = (next: string | null, fallback: string) => (next && /^\/(?![/\\])/.test(next) ? next : fallback);

/**
 * Lands here after Google sign-in, an email confirmation link, or a password-reset link.
 * `code` (PKCE) is exchanged for a session; `token_hash` (email links) is verified directly,
 * which also works when the link is opened in another browser.
 */
export const Route = createFileRoute("/api/auth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const tokenHash = url.searchParams.get("token_hash");
        const type = url.searchParams.get("type") as EmailOtpType | null;
        const next = safe(url.searchParams.get("next"), type === "recovery" ? "/nouveau-mot-de-passe" : "/tableau-de-bord");
        const supabase = authClient();
        if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
          if (!error) return redirect(next);
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error) return redirect(next);
        }
        return redirect("/connexion?erreur=lien");
      },
    },
  },
});
