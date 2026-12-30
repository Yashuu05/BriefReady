import { useState, type FormEvent } from "react";
import type {
  EvidenceFinding,
  FindingCategory,
  RequirementAnalysis,
} from "../../types/workspace";
import { FindingCard } from "./FindingCard";

interface AnalysisTabProps {
  originalRequest: string;
  analysis: RequirementAnalysis;
  unverifiedFindings: EvidenceFinding[];
  filter: FindingCategory | null;
  onFilterChange: (next: FindingCategory | null) => void;
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
  onUpdateFinding: (
    id: string,
    fromCategory: FindingCategory,
    updated: {
      category: FindingCategory;
      item: string;
      evidence?: string;
      detail: string;
    }
  ) => void;
  onDeleteFinding: (id: string, category: FindingCategory) => void;
  onAddFinding: (payload: {
    category: FindingCategory;
    item: string;
    evidence?: string;
    detail: string;
  }) => void;
  onMoveUnverifiedToMissing: (finding: EvidenceFinding) => void;
  onDismissUnverified: (id: string) => void;
}

export function AnalysisTab({
  originalRequest,
  analysis,
  unverifiedFindings,
  filter,
  onFilterChange,
  selectedFindingId,
  onSelectFinding,
  onUpdateFinding,
  onDeleteFinding,
  onAddFinding,
  onMoveUnverifiedToMissing,
  onDismissUnverified,
}: AnalysisTabProps) {
  const [addingCategory, setAddingCategory] =
    useState<FindingCategory | null>(null);
  const [newItem, setNewItem] = useState("");
  const [newEvidence, setNewEvidence] = useState("");
  const [newDetail, setNewDetail] = useState("");
  const [showUnverified, setShowUnverified] = useState(false);

  const totalCount =
    analysis.confirmed.length +
    analysis.unclear.length +
    analysis.missing.length;

  const newEvidenceMatches =
    addingCategory === "missing" ||
    !newEvidence.trim() ||
    originalRequest.toLowerCase().includes(newEvidence.trim().toLowerCase());

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!addingCategory || !newItem.trim()) return;
    onAddFinding({
      category: addingCategory,
      item: newItem.trim(),
      evidence: addingCategory === "missing" ? undefined : newEvidence.trim(),
      detail: newDetail.trim(),
    });
    setAddingCategory(null);
    setNewItem("");
    setNewEvidence("");
    setNewDetail("");
  };

  const renderAddForm = (category: FindingCategory) => {
    if (addingCategory !== category) return null;
    return (
      <form
        onSubmit={handleAddSubmit}
        className="mt-3 p-4 border-[1.5px] border-plum rounded-[6px] bg-paper space-y-2.5"
      >
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Requirement title"
          className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-sheet text-[15px] text-ink"
          required
          autoFocus
        />
        {category !== "missing" && (
          <div>
            <input
              type="text"
              value={newEvidence}
              onChange={(e) => setNewEvidence(e.target.value)}
              placeholder="Exact quote from the client request"
              className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-sheet text-[15px] text-ink"
            />
            {!newEvidenceMatches && (
              <p className="mt-1 text-[13px] font-bold text-missing">
                Warning: quote not found in original request.
              </p>
            )}
          </div>
        )}
        <textarea
          rows={2}
          value={newDetail}
          onChange={(e) => setNewDetail(e.target.value)}
          placeholder={
            category === "missing"
              ? "Why this missing decision matters"
              : "Short explanation"
          }
          className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-sheet text-[15px] text-ink"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setAddingCategory(null)}
            className="min-h-[36px] px-3 text-[14px] font-bold text-ink-soft hover:text-ink cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-pill bg-plum text-sheet px-4 py-1 text-[14px]"
          >
            Add
          </button>
        </div>
      </form>
    );
  };

  const showConfirmed = filter === null || filter === "confirmed";
  const showUnclear = filter === null || filter === "unclear";
  const showMissing = filter === null || filter === "missing";

  return (
    <div className="space-y-7">
      {/* Filter chips */}
      <div className="print-hidden flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onFilterChange(null)}
          aria-pressed={filter === null}
          className={`min-h-[38px] px-3.5 rounded-full border-[1.5px] text-[14px] font-bold cursor-pointer ${
            filter === null
              ? "bg-ink text-sheet border-ink"
              : "bg-paper text-ink border-rule hover:border-ink"
          }`}
        >
          All {totalCount}
        </button>

        <button
          type="button"
          onClick={() =>
            onFilterChange(filter === "confirmed" ? null : "confirmed")
          }
          aria-pressed={filter === "confirmed"}
          className={`min-h-[38px] px-3.5 rounded-full border-[1.5px] text-[14px] font-bold cursor-pointer ${
            filter === "confirmed"
              ? "bg-confirmed text-ink border-confirmed-ink"
              : "bg-paper text-confirmed-ink border-rule hover:border-confirmed-ink"
          }`}
        >
          Confirmed {analysis.confirmed.length}
        </button>

        <button
          type="button"
          onClick={() =>
            onFilterChange(filter === "unclear" ? null : "unclear")
          }
          aria-pressed={filter === "unclear"}
          className={`min-h-[38px] px-3.5 rounded-full border-[1.5px] text-[14px] font-bold cursor-pointer ${
            filter === "unclear"
              ? "bg-unclear text-ink border-unclear-ink"
              : "bg-paper text-unclear-ink border-rule hover:border-unclear-ink"
          }`}
        >
          Unclear {analysis.unclear.length}
        </button>

        <button
          type="button"
          onClick={() =>
            onFilterChange(filter === "missing" ? null : "missing")
          }
          aria-pressed={filter === "missing"}
          className={`min-h-[38px] px-3.5 rounded-full border-[1.5px] text-[14px] font-bold cursor-pointer ${
            filter === "missing"
              ? "bg-missing text-sheet border-missing"
              : "bg-paper text-missing border-rule hover:border-missing"
          }`}
        >
          Missing {analysis.missing.length}
        </button>
      </div>

      {/* Confirmed group */}
      {showConfirmed && (
        <section aria-labelledby="group-confirmed">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3
              id="group-confirmed"
              className="flex items-center gap-2 font-display text-[20px] font-bold text-confirmed-ink"
            >
              <span
                aria-hidden="true"
                className="w-3 h-4 bg-confirmed border border-confirmed-ink rounded-[2px]"
              />
              Confirmed ({analysis.confirmed.length})
            </h3>
            <button
              type="button"
              onClick={() => setAddingCategory("confirmed")}
              className="print-hidden min-h-[34px] px-2.5 text-[13px] font-bold text-ink hover:text-plum underline underline-offset-4 cursor-pointer"
            >
              + Add item
            </button>
          </div>
          {analysis.confirmed.length === 0 ? (
            <p className="text-[15px] text-ink-soft italic">
              No confirmed requirements yet.
            </p>
          ) : (
            <div className="space-y-3">
              {analysis.confirmed.map((f) => (
                <FindingCard
                  key={f.id}
                  id={f.id}
                  category="confirmed"
                  item={f.item}
                  evidence={f.evidence}
                  detail={f.explanation}
                  originalRequest={originalRequest}
                  isSelected={selectedFindingId === f.id}
                  onSelectEvidence={() => onSelectFinding(f.id)}
                  onSave={(updated) => onUpdateFinding(f.id, "confirmed", updated)}
                  onDelete={() => onDeleteFinding(f.id, "confirmed")}
                />
              ))}
            </div>
          )}
          {renderAddForm("confirmed")}
        </section>
      )}

      {/* Unclear group */}
      {showUnclear && (
        <section aria-labelledby="group-unclear">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3
              id="group-unclear"
              className="flex items-center gap-2 font-display text-[20px] font-bold text-unclear-ink"
            >
              <span
                aria-hidden="true"
                className="w-3.5 h-1 border-b-[3px] border-unclear"
              />
              Unclear ({analysis.unclear.length})
            </h3>
            <button
              type="button"
              onClick={() => setAddingCategory("unclear")}
              className="print-hidden min-h-[34px] px-2.5 text-[13px] font-bold text-ink hover:text-plum underline underline-offset-4 cursor-pointer"
            >
              + Add item
            </button>
          </div>
          {analysis.unclear.length === 0 ? (
            <p className="text-[15px] text-ink-soft italic">
              No vague phrases flagged.
            </p>
          ) : (
            <div className="space-y-3">
              {analysis.unclear.map((f) => (
                <FindingCard
                  key={f.id}
                  id={f.id}
                  category="unclear"
                  item={f.item}
                  evidence={f.evidence}
                  detail={f.explanation}
                  originalRequest={originalRequest}
                  isSelected={selectedFindingId === f.id}
                  onSelectEvidence={() => onSelectFinding(f.id)}
                  onSave={(updated) => onUpdateFinding(f.id, "unclear", updated)}
                  onDelete={() => onDeleteFinding(f.id, "unclear")}
                />
              ))}
            </div>
          )}
          {renderAddForm("unclear")}
        </section>
      )}

      {/* Missing group */}
      {showMissing && (
        <section aria-labelledby="group-missing">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3
              id="group-missing"
              className="flex items-center gap-2 font-display text-[20px] font-bold text-missing"
            >
              <span
                aria-hidden="true"
                className="w-3 h-4 border-2 border-dashed border-missing rounded-[2px]"
              />
              Missing ({analysis.missing.length})
            </h3>
            <button
              type="button"
              onClick={() => setAddingCategory("missing")}
              className="print-hidden min-h-[34px] px-2.5 text-[13px] font-bold text-ink hover:text-plum underline underline-offset-4 cursor-pointer"
            >
              + Add item
            </button>
          </div>
          {analysis.missing.length === 0 ? (
            <p className="text-[15px] text-ink-soft italic">
              No missing decisions flagged.
            </p>
          ) : (
            <div className="space-y-3">
              {analysis.missing.map((f) => (
                <FindingCard
                  key={f.id}
                  id={f.id}
                  category="missing"
                  item={f.item}
                  detail={f.reason}
                  originalRequest={originalRequest}
                  isSelected={selectedFindingId === f.id}
                  onSave={(updated) => onUpdateFinding(f.id, "missing", updated)}
                  onDelete={() => onDeleteFinding(f.id, "missing")}
                />
              ))}
            </div>
          )}
          {renderAddForm("missing")}
        </section>
      )}

      {/* Unverified findings audit drawer */}
      {unverifiedFindings.length > 0 && (
        <div className="pt-5 border-t border-rule">
          <button
            type="button"
            aria-expanded={showUnverified}
            onClick={() => setShowUnverified((prev) => !prev)}
            className="text-[14px] font-bold text-ink-soft hover:text-ink cursor-pointer flex items-center gap-2"
          >
            <span aria-hidden="true">{showUnverified ? "▾" : "▸"}</span>
            <span>
              {unverifiedFindings.length}{" "}
              {unverifiedFindings.length === 1 ? "item was" : "items were"}{" "}
              filtered out because its quote did not match the original message.
            </span>
          </button>

          {showUnverified && (
            <ul className="mt-3 space-y-2.5">
              {unverifiedFindings.map((uv) => (
                <li
                  key={uv.id}
                  className="p-3.5 border border-rule rounded-[6px] bg-paper/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <p className="text-[15px] font-bold text-ink">{uv.item}</p>
                    <p className="text-[14px] text-ink-soft">
                      Quoted “{uv.evidence}” — {uv.explanation}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMoveUnverifiedToMissing(uv)}
                      className="min-h-[34px] px-3 rounded-full border-[1.5px] border-missing text-[13px] font-bold text-missing hover:bg-missing/10 cursor-pointer"
                    >
                      Move to Missing
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissUnverified(uv.id)}
                      className="min-h-[34px] px-2 text-[13px] font-bold text-ink-soft hover:text-ink cursor-pointer"
                    >
                      Ignore
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
