import { createFileRoute } from "@tanstack/react-router";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { exchangeToken, writeSession } from "@/lib/whop.server";

const redirect = (to: string) => new Response(null, { status: 302, headers: { Location: to } });

export const Route = createFileRoute("/api/oauth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");
        const verifier = getCookie("oauth_verifier");
        const expectedState = getCookie("oauth_state");
        const returnTo = getCookie("oauth_return") ?? "/tableau-de-bord";
        for (const name of ["oauth_verifier", "oauth_state", "oauth_nonce", "oauth_return"]) setCookie(name, "", { path: "/", maxAge: 0 });

        if (!code || !state || !verifier || state !== expectedState) return redirect("/connexion?erreur=1");
        const token = await exchangeToken({
          grant_type: "authorization_code",
          code,
          code_verifier: verifier,
          redirect_uri: `${url.origin}/api/oauth/callback`,
        });
        if (!token) return redirect("/connexion?erreur=1");
        writeSession(token);
        return redirect(returnTo);
      },
    },
  },
});
