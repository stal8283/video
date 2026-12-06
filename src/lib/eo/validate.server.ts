import type { Line, TaskId } from "./content";

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const MAX_LINES = 60;
const MAX_CHARS = 1500;
const MAX_CONTEXT = 600;

function str(v: unknown, max: number): string | null {
  return typeof v === "string" ? v.slice(0, max) : null;
}

/** Validates and bounds one task transcript from an untrusted request body. */
export function parseTranscript(v: unknown): { task: TaskId; ref: string; context: string; lines: Line[] } | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const task = o.task;
  if (task !== 1 && task !== 2 && task !== 3) return null;
  const context = str(o.context, MAX_CONTEXT) ?? "";
  const ref = str(o.ref, 20) ?? "";
  if (!Array.isArray(o.lines)) return null;
  const lines: Line[] = [];
  for (const raw of o.lines.slice(-MAX_LINES)) {
    if (!raw || typeof raw !== "object") return null;
    const l = raw as Record<string, unknown>;
    if (l.speaker !== "examinateur" && l.speaker !== "candidat") return null;
    lines.push({ speaker: l.speaker, text: str(l.text, MAX_CHARS) ?? "" });
  }
  return { task, ref, context, lines };
}
