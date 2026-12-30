import type {
  BriefDraft,
  DeliverableItem,
  PendingDeliverableItem,
  RequirementAnalysis,
} from "../types/workspace";

export function buildInitialBriefDraft(
  analysis: RequirementAnalysis
): BriefDraft {
  const firstConfirmed = analysis.confirmed[0]?.item;
  const title = firstConfirmed
    ? `${firstConfirmed} brief`
    : "Project brief draft";

  const confirmedNames = analysis.confirmed.map((c) => c.item);
  const openCount = analysis.unclear.length + analysis.missing.length;

  let summary = "";
  if (confirmedNames.length > 0) {
    summary = `Confirmed scope covers: ${confirmedNames.join(", ")}.`;
    if (openCount > 0) {
      summary += ` ${openCount} ${
        openCount === 1 ? "item remains" : "items remain"
      } to be confirmed before starting work.`;
    }
  } else {
    summary =
      "No requirements were explicitly confirmed yet. Review the open items below with the client.";
  }

  return {
    title,
    summary,
    notes: "",
  };
}

export function buildInitialDeliverables(
  analysis: RequirementAnalysis
): DeliverableItem[] {
  return analysis.confirmed.map((item) => ({
    id: `del-${item.id}`,
    text: item.item,
    checked: false,
    sourceId: item.id,
  }));
}

export function buildPendingDeliverables(
  analysis: RequirementAnalysis
): PendingDeliverableItem[] {
  const unclearPending: PendingDeliverableItem[] = analysis.unclear.map(
    (item) => ({
      id: `pend-${item.id}`,
      text: item.item,
      reason: item.explanation,
      sourceCategory: "unclear",
      sourceId: item.id,
    })
  );

  const missingPending: PendingDeliverableItem[] = analysis.missing.map(
    (item) => ({
      id: `pend-${item.id}`,
      text: item.item,
      reason: item.reason,
      sourceCategory: "missing",
      sourceId: item.id,
    })
  );

  return [...unclearPending, ...missingPending];
}
