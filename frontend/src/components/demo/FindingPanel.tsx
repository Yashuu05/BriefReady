import type { Category, Finding } from "../../types/findings";

interface FindingPanelProps {
  findings: Finding[];
  selectedFinding: Finding | null;
  filter: Category | null;
  countsDone: boolean;
  onToggleFilter: (category: Category) => void;
  onSelectFinding: (id: string) => void;
}

function StatusGlyph({ category }: { category: Category }) {
  if (category === "confirmed") {
    return (
      <span
        aria-hidden="true"
        className="inline-block w-3 h-4 bg-confirmed border border-confirmed-ink rounded-[2px] shrink-0"
      />
    );
  }
  if (category === "unclear") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 18 10"
        className="w-4 h-3 shrink-0"
      >
        <path
          d="M1 5 Q 4.5 1, 8.5 5 T 17 5"
          fill="none"
          stroke="var(--color-unclear)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-block w-3 h-4 border-2 border-dashed border-missing rounded-[2px] shrink-0"
    />
  );
}

const META: Record<
  Category,
  { label: string; labelClass: string; activeBg: string }
> = {
  confirmed: {
    label: "Confirmed",
    labelClass: "text-confirmed-ink",
    activeBg: "bg-confirmed/25 border-confirmed-ink",
  },
  unclear: {
    label: "Unclear",
    labelClass: "text-unclear-ink",
    activeBg: "bg-unclear/25 border-unclear-ink",
  },
  missing: {
    label: "Missing",
    labelClass: "text-missing",
    activeBg: "bg-missing/10 border-missing",
  },
};

export function FindingPanel({
  findings,
  selectedFinding,
  filter,
  countsDone,
  onToggleFilter,
  onSelectFinding,
}: FindingPanelProps) {
  const counts: Record<Category, number> = {
    confirmed: findings.filter((f) => f.category === "confirmed").length,
    unclear: findings.filter((f) => f.category === "unclear").length,
    missing: findings.filter((f) => f.category === "missing").length,
  };

  const categories: Category[] = ["confirmed", "unclear", "missing"];

  return (
    <aside
      aria-label="Findings summary"
      className="doc-sheet-flat p-5 sm:p-6 flex flex-col gap-5 h-full"
    >
      <div className="flex flex-col gap-2">
        {categories.map((cat) => {
          const isActive = filter === cat;
          const m = META[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onToggleFilter(cat)}
              aria-pressed={isActive}
              className={`min-h-[44px] w-full px-3.5 py-2 flex items-center justify-between gap-3 rounded-[6px] border-[1.5px] cursor-pointer transition-colors ${
                isActive
                  ? m.activeBg
                  : filter !== null
                    ? "border-rule opacity-60 hover:opacity-100 hover:border-ink"
                    : "border-rule hover:border-ink"
              }`}
            >
              <span className="flex items-center gap-2.5 text-[15px] font-bold">
                <StatusGlyph category={cat} />
                <span className={m.labelClass}>{m.label}</span>
              </span>
              <span className="font-display text-[20px] font-extrabold text-ink tabular-nums">
                {countsDone ? counts[cat] : "–"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live region explaining the selected phrase or missing slot */}
      <div
        aria-live="polite"
        className="border-t border-rule pt-4 flex-1 flex flex-col justify-between gap-3 min-h-[120px]"
      >
        {selectedFinding ? (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <StatusGlyph category={selectedFinding.category} />
              <span
                className={`text-[14px] font-bold ${
                  META[selectedFinding.category].labelClass
                }`}
              >
                {META[selectedFinding.category].label}
              </span>
            </div>
            <p className="font-display text-[19px] font-semibold text-ink mb-1">
              {selectedFinding.item}
            </p>
            {selectedFinding.category === "missing" ? (
              <p className="text-[15px] leading-[1.55] text-ink-soft">
                {selectedFinding.reason}
              </p>
            ) : (
              <>
                <p className="text-[15px] leading-[1.55] text-ink-soft mb-2.5">
                  {selectedFinding.explanation}
                </p>
                <p className="text-[14px] text-ink-soft">
                  Client wrote:{" "}
                  <span className="font-bold text-ink">
                    “{selectedFinding.evidence}”
                  </span>
                </p>
              </>
            )}
          </div>
        ) : (
          <div>
            <p className="text-[15px] leading-[1.55] text-ink-soft">
              Select a highlighted phrase or a dashed slot to see why it was
              flagged. Select a status above to isolate one group.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {findings
                .filter((f) => filter === null || f.category === filter)
                .slice(0, 3)
                .map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectFinding(f.id)}
                    className="text-[13px] font-bold text-ink underline decoration-rule underline-offset-2 hover:decoration-ink cursor-pointer"
                  >
                    {f.item}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
