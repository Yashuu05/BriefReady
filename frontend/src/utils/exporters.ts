import type {
  BriefDraft,
  DeliverableItem,
  PendingDeliverableItem,
  QuestionsByPriority,
  RequirementAnalysis,
} from "../types/workspace";

export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || "project-brief";
}

export function toPlainQuestions(questions: QuestionsByPriority): string {
  const lines: string[] = [];
  let index = 1;

  const pushGroup = (label: string, items: string[]) => {
    if (items.length === 0) return;
    lines.push(`${label}:`);
    items.forEach((q) => {
      lines.push(`${index}. ${q}`);
      index += 1;
    });
    lines.push("");
  };

  pushGroup("High priority", questions.high_priority);
  pushGroup("Important", questions.important);
  pushGroup("Additional", questions.additional);

  return lines.join("\n").trim();
}

export function toPlainChecklist(
  deliverables: DeliverableItem[],
  pending: PendingDeliverableItem[]
): string {
  const lines: string[] = ["Agreed deliverables:"];
  if (deliverables.length === 0) {
    lines.push("- (None confirmed yet)");
  } else {
    deliverables.forEach((d) => {
      lines.push(`- [${d.checked ? "x" : " "}] ${d.text}`);
    });
  }

  if (pending.length > 0) {
    lines.push("");
    lines.push("Pending confirmation (not agreed yet):");
    pending.forEach((p) => {
      lines.push(`- [?] ${p.text} — ${p.reason}`);
    });
  }

  return lines.join("\n");
}

export function toPlainBrief(
  draft: BriefDraft,
  analysis: RequirementAnalysis
): string {
  const lines: string[] = [`# ${draft.title}`, "", draft.summary, ""];

  lines.push("## Confirmed scope");
  if (analysis.confirmed.length === 0) {
    lines.push("- None confirmed yet.");
  } else {
    analysis.confirmed.forEach((c) => {
      lines.push(`- **${c.item}** — "${c.evidence}" (${c.explanation})`);
    });
  }

  lines.push("", "## To be confirmed");
  const openItems = [
    ...analysis.unclear.map((u) => `- **${u.item}** (Unclear: "${u.evidence}") — ${u.explanation}`),
    ...analysis.missing.map((m) => `- **${m.item}** (Missing) — ${m.reason}`),
  ];
  if (openItems.length === 0) {
    lines.push("- No open items remaining.");
  } else {
    lines.push(...openItems);
  }

  if (draft.notes.trim()) {
    lines.push("", "## Notes & assumptions", draft.notes.trim());
  }

  return lines.join("\n");
}

export function toMarkdown(params: {
  originalRequest: string;
  draft: BriefDraft;
  analysis: RequirementAnalysis;
  deliverables: DeliverableItem[];
  pending: PendingDeliverableItem[];
  questions: QuestionsByPriority;
}): string {
  const { originalRequest, draft, analysis, deliverables, pending, questions } =
    params;

  const sections: string[] = [
    `# ${draft.title}`,
    "",
    "> Draft prepared with BriefReady. Review all details before sending to a client.",
    "",
    "## Original Client Request",
    "",
    `> ${originalRequest.replace(/\n/g, "\n> ")}`,
    "",
    "## Summary",
    "",
    draft.summary,
    "",
    "## Requirement Analysis",
    "",
    "### Confirmed",
    ...(analysis.confirmed.length
      ? analysis.confirmed.map(
          (c) => `- **${c.item}** — Evidence: "${c.evidence}" — ${c.explanation}`
        )
      : ["- None"]),
    "",
    "### Unclear",
    ...(analysis.unclear.length
      ? analysis.unclear.map(
          (u) => `- **${u.item}** — Evidence: "${u.evidence}" — ${u.explanation}`
        )
      : ["- None"]),
    "",
    "### Missing (To be confirmed)",
    ...(analysis.missing.length
      ? analysis.missing.map((m) => `- **${m.item}** — ${m.reason}`)
      : ["- None"]),
    "",
    "## Deliverables Checklist",
    "",
    toPlainChecklist(deliverables, pending),
    "",
    "## Client Clarification Questions",
    "",
    toPlainQuestions(questions) || "No clarification questions.",
  ];

  if (draft.notes.trim()) {
    sections.push("", "## Notes & Assumptions", "", draft.notes.trim());
  }

  return sections.join("\n") + "\n";
}

export function toJsonExport(params: {
  threadId: string | null;
  originalRequest: string;
  draft: BriefDraft;
  analysis: RequirementAnalysis;
  deliverables: DeliverableItem[];
  pending: PendingDeliverableItem[];
  questions: QuestionsByPriority;
}): string {
  return JSON.stringify(
    {
      thread_id: params.threadId,
      original_request: params.originalRequest,
      brief: params.draft,
      requirement_analysis: {
        confirmed: params.analysis.confirmed.map(({ item, evidence, explanation }) => ({
          item,
          evidence,
          explanation,
        })),
        unclear: params.analysis.unclear.map(({ item, evidence, explanation }) => ({
          item,
          evidence,
          explanation,
        })),
        missing: params.analysis.missing.map(({ item, reason }) => ({
          item,
          reason,
        })),
      },
      deliverables: {
        agreed: params.deliverables.map(({ text, checked }) => ({ text, checked })),
        pending_confirmation: params.pending.map(({ text, reason, sourceCategory }) => ({
          text,
          reason,
          source_category: sourceCategory,
        })),
      },
      clarification_questions: params.questions,
    },
    null,
    2
  );
}

export function downloadFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
