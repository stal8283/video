import { createFileRoute } from "@tanstack/react-router";
import { speakingTopics } from "@/lib/bank/public.server";

/** Task 2 situations and task 3 topics, without the examiner's fact sheets. */
export const Route = createFileRoute("/api/eo/topics")({
  server: {
    handlers: {
      GET: async () =>
        new Response(JSON.stringify(speakingTopics()), {
          headers: { "content-type": "application/json", "cache-control": "public, max-age=300" },
        }),
    },
  },
});
