import type { Category, Finding } from "../../types/findings";
import { segment } from "../../utils/segment";

interface MarkedMessageProps {
  request: string;
  findings: Finding[];
  selectedId: string | null;
  filter: Category | null;
  confirmedDone: boolean;
  unclearDone: boolean;
  onSelect: (id: string) => void;
}

export function MarkedMessage({
  request,
  findings,
  selectedId,
  filter,
  confirmedDone,
  unclearDone,
  onSelect,
}: MarkedMessageProps) {
  const segments = segment(request, findings);

  return (
    <div
      className={`text-[21px] sm:text-[26px] lg:text-[30px] leading-[1.9] font-normal text-ink ${
        confirmedDone ? "is-confirmed-marked" : ""
      } ${unclearDone ? "is-unclear-marked" : ""}`}
    >
      <span aria-hidden="true" className="text-ink-soft mr-1 select-none">
        “
      </span>
      {segments.map((seg, idx) => {
        if (!seg.finding) {
          return <span key={idx}>{seg.text}</span>;
        }

        const f = seg.finding;
        const isConfirmed = f.category === "confirmed";
        const isSelected = selectedId === f.id;
        const isDimmed = filter !== null && filter !== f.category;

        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onSelect(f.id)}
            aria-pressed={isSelected}
            aria-label={`${seg.text}, ${f.category}. Show explanation`}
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
      <span aria-hidden="true" className="text-ink-soft ml-1 select-none">
        ”
      </span>
    </div>
  );
}
