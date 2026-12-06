import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";
import { supabaseConfig } from "@/lib/supabase.server";

/** Public Supabase settings for the browser sign-in client (the anon key is public by design). */
export const Route = createFileRoute("/api/auth/config")({
  server: {
    handlers: {
      GET: async () => {
        const cfg = supabaseConfig();
        return json(cfg ? { url: cfg.url, anonKey: cfg.anonKey } : { url: null, anonKey: null });
      },
    },
  },
});
