import { createFileRoute } from "@tanstack/react-router";
import { setCookie } from "@tanstack/react-start/server";
import { clearSession } from "@/lib/whop.server";

export const Route = createFileRoute("/api/oauth/logout")({
  server: {
    handlers: {
      POST: async () => {
        clearSession();
        setCookie("eo_exam", "", { path: "/api/eo", maxAge: 0 });
        return new Response(null, { status: 204 });
      },
    },
  },
});
