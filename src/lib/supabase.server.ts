// Server-only Supabase access.
// - `authClient()` reads and refreshes the visitor's session from cookies (anon key).
// - `db()` uses the service-role key and bypasses row-level security: only call it after
//   working out who the visitor is with `currentUser()`.
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { getCookies, setCookie } from "@tanstack/react-start/server";

export function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function hasSupabase(): boolean {
  return Boolean(supabaseConfig() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function authClient(): SupabaseClient {
  const cfg = supabaseConfig();
  if (!cfg) throw new Error("supabase_not_configured");
  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll: () => Object.entries(getCookies()).map(([name, value]) => ({ name, value: value ?? "" })),
      setAll: (list) => {
        for (const { name, value, options } of list) setCookie(name, value, options);
      },
    },
  });
}

let service: SupabaseClient | null = null;
export function db(): SupabaseClient {
  const cfg = supabaseConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!cfg || !key) throw new Error("supabase_not_configured");
  // Stateless client: no session is stored, so sharing it across requests is safe.
  service ??= createClient(cfg.url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return service;
}

/** The signed-in visitor, verified with Supabase Auth (refreshes an expired session). */
export async function currentUser(): Promise<User | null> {
  if (!supabaseConfig()) return null;
  const { data, error } = await authClient().auth.getUser();
  return error ? null : data.user;
}
