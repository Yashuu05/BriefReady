import { useRef, type KeyboardEvent } from "react";

export interface TabOption {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  variant?: "sample" | "folder";
  idPrefix: string;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  variant = "sample",
  idPrefix,
}: TabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") nextIdx = 0;
    if (e.key === "End") nextIdx = tabs.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = tabs[nextIdx];
      onChange(target.id);
      refs.current[nextIdx]?.focus();
    }
  };

  if (variant === "folder") {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 -mb-[1.5px] relative z-10"
      >
        {tabs.map((tab, idx) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[idx] = el;
              }}
              id={`${idPrefix}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`min-h-[44px] px-5 py-2.5 text-[15px] font-bold whitespace-nowrap cursor-pointer border-[1.5px] border-ink rounded-t-lg transition-colors ${
                isActive
                  ? "bg-sheet text-ink border-b-sheet"
                  : "bg-rule/70 text-ink-soft hover:bg-rule border-b-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-1"
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`min-h-[44px] px-4 py-2 text-[15px] font-bold whitespace-nowrap rounded-full border-[1.5px] cursor-pointer transition-colors ${
              isActive
                ? "bg-ink text-sheet border-ink"
                : "bg-sheet text-ink border-rule hover:border-ink"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
