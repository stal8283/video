// Browser Supabase client, used only for sign-in, sign-up, Google and password flows.
// Data reads and writes go through the app's own /api routes.
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: Promise<SupabaseClient | null> | null = null;

export function browserClient(): Promise<SupabaseClient | null> {
  client ??= fetch("/api/auth/config")
    .then((r) => r.json() as Promise<{ url: string | null; anonKey: string | null }>)
    .then((c) => (c.url && c.anonKey ? createBrowserClient(c.url, c.anonKey) : null))
    .catch(() => {
      client = null;
      return null;
    });
  return client;
}

/** Where Supabase sends the browser back after Google, email confirmation or a reset link. */
export function callbackUrl(next: string): string {
  return `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(next)}`;
}
