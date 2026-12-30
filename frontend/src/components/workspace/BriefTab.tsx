import { useState } from "react";
import type { BriefDraft, RequirementAnalysis } from "../../types/workspace";
import { toPlainBrief } from "../../utils/exporters";

interface BriefTabProps {
  draft: BriefDraft;
  analysis: RequirementAnalysis;
  onChangeDraft: (next: BriefDraft) => void;
  onDownloadMarkdown: () => void;
}

export function BriefTab({
  draft,
  analysis,
  onChangeDraft,
  onDownloadMarkdown,
}: BriefTabProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(toPlainBrief(draft, analysis));
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
    }
  };

  const openItems = [
    ...analysis.unclear.map((u) => ({
      id: u.id,
      title: u.item,
      detail: u.explanation,
      kind: "Unclear",
    })),
    ...analysis.missing.map((m) => ({
      id: m.id,
      title: m.item,
      detail: m.reason,
      kind: "Missing",
    })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="brief-title"
          className="block text-[13px] font-bold text-ink-soft mb-1.5"
        >
          Project title
        </label>
        <input
          id="brief-title"
          type="text"
          value={draft.title}
          onChange={(e) => onChangeDraft({ ...draft, title: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-[6px] border-[1.5px] border-ink bg-paper font-display text-[24px] font-bold text-ink focus:outline-none focus:ring-[3px] focus:ring-plum focus:ring-offset-2"
        />
      </div>

      <div>
        <label
          htmlFor="brief-summary"
          className="block text-[13px] font-bold text-ink-soft mb-1.5"
        >
          Project summary
        </label>
        <textarea
          id="brief-summary"
          rows={3}
          value={draft.summary}
          onChange={(e) => onChangeDraft({ ...draft, summary: e.target.value })}
          className="w-full p-3.5 rounded-[6px] border-[1.5px] border-ink bg-paper text-[16px] leading-[1.6] text-ink focus:outline-none focus:ring-[3px] focus:ring-plum focus:ring-offset-2"
        />
      </div>

      <div>
        <h3 className="font-display text-[20px] font-bold text-confirmed-ink mb-3">
          Confirmed scope
        </h3>
        {analysis.confirmed.length === 0 ? (
          <p className="text-[15px] text-ink-soft italic">
            No items confirmed yet.
          </p>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {analysis.confirmed.map((c) => (
              <li
                key={c.id}
                className="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
              >
                <span className="text-[16px] font-bold text-ink">{c.item}</span>
                <span className="text-[14px] text-ink-soft">
                  Evidence: “{c.evidence}”
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="font-display text-[20px] font-bold text-missing mb-3">
          Open decisions — To be confirmed
        </h3>
        {openItems.length === 0 ? (
          <p className="text-[15px] text-ink-soft italic">
            All flagged decisions are resolved.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {openItems.map((entry) => (
              <li
                key={entry.id}
                className="p-3.5 border-2 border-dashed border-missing rounded-[10px] bg-paper/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <p className="text-[16px] font-bold text-ink">{entry.title}</p>
                  <p className="text-[14px] text-ink-soft">{entry.detail}</p>
                </div>
                <span className="inline-flex items-center self-start sm:self-center px-2.5 py-0.5 rounded-full border border-missing text-[12px] font-bold text-missing whitespace-nowrap">
                  To be confirmed
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-notes"
          className="block text-[13px] font-bold text-ink-soft mb-1.5"
        >
          Notes &amp; assumptions
        </label>
        <textarea
          id="brief-notes"
          rows={3}
          value={draft.notes}
          onChange={(e) => onChangeDraft({ ...draft, notes: e.target.value })}
          placeholder="Add constraints, references, or decisions after your client call."
          className="w-full p-3.5 rounded-[6px] border-[1.5px] border-ink bg-paper text-[16px] leading-[1.6] text-ink placeholder:text-ink-soft/75 focus:outline-none focus:ring-[3px] focus:ring-plum focus:ring-offset-2"
        />
      </div>

      <div className="print-hidden pt-4 border-t border-rule flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="btn-pill bg-plum text-sheet px-5 py-2 text-[15px]"
        >
          {copyStatus === "copied" ? "Copied" : "Copy brief"}
        </button>
        <button
          type="button"
          onClick={onDownloadMarkdown}
          className="btn-pill bg-sheet text-ink px-5 py-2 text-[15px]"
        >
          Download .md
        </button>
        {copyStatus === "error" && (
          <p role="alert" className="text-[14px] font-bold text-missing">
            Couldn&apos;t copy. Use Download .md instead.
          </p>
        )}
      </div>
    </div>
  );
}
