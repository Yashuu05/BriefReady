import { useEffect, useState, type FormEvent } from "react";
import type { FindingCategory } from "../../types/workspace";

interface FindingCardProps {
  id: string;
  category: FindingCategory;
  item: string;
  evidence?: string;
  detail: string;
  originalRequest: string;
  isSelected: boolean;
  onSelectEvidence?: () => void;
  onSave: (updated: {
    category: FindingCategory;
    item: string;
    evidence?: string;
    detail: string;
  }) => void;
  onDelete: () => void;
}

const STYLE_MAP: Record<
  FindingCategory,
  { border: string; labelClass: string; quoteBg: string; label: string }
> = {
  confirmed: {
    border: "border-ink bg-sheet",
    labelClass: "text-confirmed-ink",
    quoteBg: "bg-confirmed/55 border-confirmed-ink",
    label: "Confirmed",
  },
  unclear: {
    border: "border-ink bg-sheet",
    labelClass: "text-unclear-ink",
    quoteBg: "bg-unclear/35 border-unclear-ink",
    label: "Unclear",
  },
  missing: {
    border: "border-2 border-dashed border-missing rounded-[10px] bg-paper/70",
    labelClass: "text-missing",
    quoteBg: "",
    label: "Missing",
  },
};

export function FindingCard({
  id,
  category,
  item,
  evidence,
  detail,
  originalRequest,
  isSelected,
  onSelectEvidence,
  onSave,
  onDelete,
}: FindingCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftCategory, setDraftCategory] = useState<FindingCategory>(category);
  const [draftItem, setDraftItem] = useState(item);
  const [draftEvidence, setDraftEvidence] = useState(evidence ?? "");
  const [draftDetail, setDraftDetail] = useState(detail);

  useEffect(() => {
    setDraftCategory(category);
    setDraftItem(item);
    setDraftEvidence(evidence ?? "");
    setDraftDetail(detail);
  }, [category, item, evidence, detail]);

  const s = STYLE_MAP[category];
  const evidenceMatches =
    draftCategory === "missing" ||
    !draftEvidence.trim() ||
    originalRequest.toLowerCase().includes(draftEvidence.trim().toLowerCase());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draftItem.trim()) return;
    onSave({
      category: draftCategory,
      item: draftItem.trim(),
      evidence:
        draftCategory === "missing" ? undefined : draftEvidence.trim(),
      detail: draftDetail.trim(),
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        id={`finding-card-${id}`}
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setEditing(false);
            setDraftCategory(category);
            setDraftItem(item);
            setDraftEvidence(evidence ?? "");
            setDraftDetail(detail);
          }
        }}
        className="p-4 border-[1.5px] border-plum rounded-[6px] bg-sheet space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor={`edit-item-${id}`}
              className="block text-[13px] font-bold text-ink-soft mb-1"
            >
              Title
            </label>
            <input
              id={`edit-item-${id}`}
              type="text"
              value={draftItem}
              onChange={(e) => setDraftItem(e.target.value)}
              className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-paper text-[15px] text-ink"
              required
            />
          </div>

          <div>
            <label
              htmlFor={`edit-cat-${id}`}
              className="block text-[13px] font-bold text-ink-soft mb-1"
            >
              Category
            </label>
            <select
              id={`edit-cat-${id}`}
              value={draftCategory}
              onChange={(e) =>
                setDraftCategory(e.target.value as FindingCategory)
              }
              className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-paper text-[15px] text-ink"
            >
              <option value="confirmed">Confirmed</option>
              <option value="unclear">Unclear</option>
              <option value="missing">Missing</option>
            </select>
          </div>
        </div>

        {draftCategory !== "missing" && (
          <div>
            <label
              htmlFor={`edit-ev-${id}`}
              className="block text-[13px] font-bold text-ink-soft mb-1"
            >
              Quoted evidence from request
            </label>
            <input
              id={`edit-ev-${id}`}
              type="text"
              value={draftEvidence}
              onChange={(e) => setDraftEvidence(e.target.value)}
              className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-paper text-[15px] text-ink"
            />
            {!evidenceMatches && (
              <p className="mt-1 text-[13px] font-bold text-missing">
                This phrase does not match the original request text verbatim.
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor={`edit-detail-${id}`}
            className="block text-[13px] font-bold text-ink-soft mb-1"
          >
            {draftCategory === "missing" ? "Why it matters" : "Explanation"}
          </label>
          <textarea
            id={`edit-detail-${id}`}
            rows={2}
            value={draftDetail}
            onChange={(e) => setDraftDetail(e.target.value)}
            className="w-full px-3 py-2 rounded-[4px] border-[1.5px] border-ink bg-paper text-[15px] text-ink"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setDraftCategory(category);
              setDraftItem(item);
              setDraftEvidence(evidence ?? "");
              setDraftDetail(detail);
            }}
            className="min-h-[38px] px-3.5 text-[14px] font-bold text-ink-soft hover:text-ink cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-pill bg-plum text-sheet px-4 py-1.5 text-[14px]"
          >
            Save
          </button>
        </div>
      </form>
    );
  }

  return (
    <article
      id={`finding-card-${id}`}
      className={`p-4 border-[1.5px] rounded-[6px] transition-shadow ${s.border} ${
        isSelected ? "ring-[3px] ring-plum ring-offset-2" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-[19px] font-semibold text-ink leading-snug">
            {item}
          </h4>

          {category !== "missing" && evidence && (
            <button
              type="button"
              onClick={onSelectEvidence}
              className={`mt-2 inline-flex items-center px-2.5 py-0.5 rounded-[4px] border text-[13px] font-bold text-ink cursor-pointer ${s.quoteBg}`}
            >
              “{evidence}”
            </button>
          )}

          {detail && (
            <p className="mt-2 text-[15px] leading-[1.55] text-ink-soft">
              {detail}
            </p>
          )}
        </div>

        <div className="print-hidden flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-[36px] px-2.5 rounded-[4px] text-[13px] font-bold text-ink-soft hover:text-ink hover:bg-rule/50 cursor-pointer"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${item}`}
            className="min-h-[36px] px-2.5 rounded-[4px] text-[13px] font-bold text-missing hover:bg-missing/10 cursor-pointer"
          >
            Del
          </button>
        </div>
      </div>
    </article>
  );
}
