import { createFileRoute } from "@tanstack/react-router";
import { writingCombinations } from "@/lib/bank/public.server";

/** Monthly writing combinations (3 tasks each). */
export const Route = createFileRoute("/api/ee/combinations")({
  server: {
    handlers: {
      GET: async () =>
        new Response(JSON.stringify({ combinations: writingCombinations() }), {
          headers: { "content-type": "application/json", "cache-control": "public, max-age=300" },
        }),
    },
  },
});
