import type { Finding } from "../types/findings";

export type Segment = { text: string; finding?: Finding };

export function segment(request: string, findings: Finding[]): Segment[] {
  const hits = findings
    .flatMap((f) =>
      f.category === "missing"
        ? []
        : [{ f, start: request.indexOf(f.evidence), len: f.evidence.length }]
    )
    .filter((h) => h.start >= 0)
    .sort((a, b) => a.start - b.start);

  const out: Segment[] = [];
  let cursor = 0;
  for (const { f, start, len } of hits) {
    if (start < cursor) continue; // skip overlaps
    if (start > cursor) out.push({ text: request.slice(cursor, start) });
    out.push({ text: request.slice(start, start + len), finding: f });
    cursor = start + len;
  }
  if (cursor < request.length) out.push({ text: request.slice(cursor) });
  return out;
}
