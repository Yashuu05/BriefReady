import { useState } from "react";
import type { Finding } from "../../types/findings";
import type {
  FindingCategory,
  RequirementAnalysis,
} from "../../types/workspace";
import { segment } from "../../utils/segment";
import { Sheet } from "../ui/Sheet";

interface OriginalRequestPaneProps {
  originalRequest: string;
  draftRequest: string;
  onDraftChange: (next: string) => void;
  analysis: RequirementAnalysis;
  selectedFindingId: string | null;
  filter: FindingCategory | null;
  onSelectFinding: (id: string) => void;
  onCopyAll: () => void;
  copyAllStatus: "idle" | "copied" | "error";
  onRegenerate: () => void;
}

export function OriginalRequestPane({
  originalRequest,
  draftRequest,
  onDraftChange,
  analysis,
  selectedFindingId,
  filter,
  onSelectFinding,
  onCopyAll,
  copyAllStatus,
  onRegenerate,
}: OriginalRequestPaneProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const combinedFindings: Finding[] = [
    ...analysis.confirmed.map((c) => ({
      id: c.id,
      category: "confirmed" as const,
      item: c.item,
      evidence: c.evidence,
      explanation: c.explanation,
    })),
    ...analysis.unclear.map((u) => ({
      id: u.id,
      category: "unclear" as const,
      item: u.item,
      evidence: u.evidence,
      explanation: u.explanation,
    })),
  ];

  const segments = segment(originalRequest, combinedFindings);
  const hasRequestDrift = draftRequest.trim() !== originalRequest.trim();

  const content = (
    <>
      <Sheet className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2 mb-4">
          <p className="text-[14px] font-bold text-ink-soft">
            Original request
          </p>
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="print-hidden min-h-[36px] px-3 rounded-full border-[1.5px] border-rule bg-paper text-[13px] font-bold text-ink hover:border-ink cursor-pointer"
          >
            {isEditing ? "Done editing" : "Edit"}
          </button>
        </div>

        {isEditing ? (
          <div>
            <label htmlFor="edit-original-request" className="sr-only">
              Edit original client request
            </label>
            <textarea
              id="edit-original-request"
              rows={6}
              value={draftRequest}
              onChange={(e) => onDraftChange(e.target.value)}
              className="w-full p-3.5 rounded-[6px] border-[1.5px] border-ink bg-paper text-[16px] leading-[1.6] text-ink focus:outline-none focus:ring-[3px] focus:ring-plum focus:ring-offset-2"
            />
            {hasRequestDrift && (
              <div className="mt-3 p-3 rounded-[6px] border border-unclear-ink bg-unclear/20 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-bold text-ink">
                  Request changed. Regenerate to refresh marks and quotes.
                </p>
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="btn-pill bg-sheet text-ink px-3.5 py-1 text-[13px]"
                >
                  Regenerate
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-[19px] sm:text-[21px] leading-[1.85] text-ink is-confirmed-marked is-unclear-marked whitespace-pre-wrap">
            <span aria-hidden="true" className="text-ink-soft mr-0.5 select-none">
              “
            </span>
            {segments.map((seg, idx) => {
              if (!seg.finding) {
                return <span key={idx}>{seg.text}</span>;
              }
              const f = seg.finding;
              const isConfirmed = f.category === "confirmed";
              const isSelected = selectedFindingId === f.id;
              const isDimmed = filter !== null && filter !== f.category;

              return (
                <button
                  key={`${f.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectFinding(f.id)}
                  aria-pressed={isSelected}
                  aria-label={`${seg.text}, ${f.category}. Jump to finding`}
                  className={`inline cursor-pointer text-left align-baseline transition-opacity rounded-[3px] ${
                    isConfirmed ? "mark-confirmed" : "mark-unclear"
                  } ${isDimmed ? "opacity-30" : "opacity-100"} ${
                    isSelected ? "ring-2 ring-plum ring-offset-2" : ""
                  }`}
                >
                  {seg.text}
                  {!isConfirmed && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 120 10"
                      preserveAspectRatio="none"
                      className="mark-unclear-wave"
                    >
                      <path
                        d="M0 5 Q 7.5 1, 15 5 T 30 5 T 45 5 T 60 5 T 75 5 T 90 5 T 105 5 T 120 5"
                        className="mark-unclear-path"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
            <span aria-hidden="true" className="text-ink-soft ml-0.5 select-none">
              ”
            </span>
          </div>
        )}

        {!isEditing && (
          <p className="print-hidden mt-5 pt-4 border-t border-rule text-[14px] text-ink-soft">
            Click a marked phrase to jump to its finding on the right.
          </p>
        )}
      </Sheet>

      {/* Status count strip */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="doc-sheet-flat p-3">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-confirmed-ink">
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-3.5 bg-confirmed border border-confirmed-ink rounded-[2px]"
            />
            <span>Confirmed</span>
          </div>
          <p className="mt-1 font-display text-[24px] font-extrabold text-ink tabular-nums">
            {analysis.confirmed.length}
          </p>
        </div>

        <div className="doc-sheet-flat p-3">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-unclear-ink">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-0.5 border-b-[3px] border-unclear"
            />
            <span>Unclear</span>
          </div>
          <p className="mt-1 font-display text-[24px] font-extrabold text-ink tabular-nums">
            {analysis.unclear.length}
          </p>
        </div>

        <div className="doc-sheet-flat p-3">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-missing">
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-3.5 border-2 border-dashed border-missing rounded-[2px]"
            />
            <span>Missing</span>
          </div>
          <p className="mt-1 font-display text-[24px] font-extrabold text-ink tabular-nums">
            {analysis.missing.length}
          </p>
        </div>
      </div>

      <div className="print-hidden mt-4">
        <button
          type="button"
          onClick={onCopyAll}
          className="btn-pill bg-sheet text-ink px-5 py-2.5 text-[15px] w-full"
        >
          {copyAllStatus === "copied"
            ? "Copied Markdown"
            : "Copy all as Markdown"}
        </button>
        {copyAllStatus === "error" && (
          <p role="alert" className="mt-2 text-[13px] font-bold text-missing">
            Couldn&apos;t copy. Use Download → Markdown instead.
          </p>
        )}
      </div>
    </>
  );

  return (
    <div className="lg:sticky lg:top-[88px]">
      {/* Mobile collapsible toggle */}
      <div className="sm:hidden print-hidden mb-3">
        <button
          type="button"
          aria-expanded={mobileExpanded}
          onClick={() => setMobileExpanded((prev) => !prev)}
          className="w-full min-h-[48px] px-4 py-2.5 doc-sheet-flat flex items-center justify-between text-[15px] font-bold text-ink cursor-pointer"
        >
          <span>
            {mobileExpanded ? "Hide original request" : "Show original request"}
          </span>
          <span aria-hidden="true">{mobileExpanded ? "▴" : "▾"}</span>
        </button>
      </div>

      <div className={`${mobileExpanded ? "block" : "hidden"} sm:block print-block`}>
        {content}
      </div>
    </div>
  );
}
