import type { CSSProperties } from "react";
import type { Category, Finding } from "../../types/findings";

interface MissingSlotProps {
  finding: Extract<Finding, { category: "missing" }>;
  visible: boolean;
  index: number;
  selected: boolean;
  filter: Category | null;
  onSelect: (id: string) => void;
}

const TILTS = ["-1.5deg", "1deg", "-0.8deg", "1.4deg"];

export function MissingSlot({
  finding,
  visible,
  index,
  selected,
  filter,
  onSelect,
}: MissingSlotProps) {
  const isDimmed = filter !== null && filter !== "missing";
  const tilt = TILTS[index % TILTS.length];

  return (
    <button
      type="button"
      onClick={() => onSelect(finding.id)}
      aria-pressed={selected}
      aria-label={`${finding.item}, missing. Show explanation`}
      style={{ "--slot-tilt": tilt } as CSSProperties}
      className={`missing-slot ${visible ? "is-visible" : ""} ${
        isDimmed ? "opacity-30" : ""
      } ${
        selected ? "ring-2 ring-plum ring-offset-2" : ""
      } min-h-[44px] px-4 py-2.5 inline-flex items-center gap-2 text-[15px] font-bold text-missing cursor-pointer text-left`}
    >
      <span
        aria-hidden="true"
        className="w-1 h-4 border-l-2 border-dashed border-missing shrink-0"
      />
      <span>{finding.item}</span>
    </button>
  );
}
