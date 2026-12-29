import { useState } from "react";
import { VAGUE_WORDS } from "../../data/content";
import { Sheet } from "../ui/Sheet";

export function VagueWords() {
  const [activeId, setActiveId] = useState<(typeof VAGUE_WORDS)[number]["id"]>(
    VAGUE_WORDS[0].id
  );
  const active = VAGUE_WORDS.find((w) => w.id === activeId) ?? VAGUE_WORDS[0];

  return (
    <section
      aria-labelledby="vague-heading"
      className="py-[72px] lg:py-[120px] border-t border-rule"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-[780px]">
          <h2
            id="vague-heading"
            className="font-display font-extrabold text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink"
          >
            “Modern” and “ASAP” are not instructions.
          </h2>
          <p className="mt-4 text-[17px] sm:text-[18px] leading-[1.6] text-ink-soft">
            Select either word below to see three different things your client
            could mean.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <p className="font-display text-[26px] sm:text-[32px] font-semibold leading-[1.45] text-ink">
              “I need a{" "}
              <button
                type="button"
                aria-expanded={activeId === "modern"}
                aria-controls="vague-meanings-panel"
                onClick={() => setActiveId("modern")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] border-[1.5px] cursor-pointer transition-colors align-baseline ${
                  activeId === "modern"
                    ? "bg-unclear border-ink text-ink"
                    : "bg-sheet border-ink-soft text-ink hover:border-ink"
                }`}
              >
                <span>modern</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  ▾
                </span>
              </button>{" "}
              restaurant website with online ordering,{" "}
              <button
                type="button"
                aria-expanded={activeId === "asap"}
                aria-controls="vague-meanings-panel"
                onClick={() => setActiveId("asap")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] border-[1.5px] cursor-pointer transition-colors align-baseline ${
                  activeId === "asap"
                    ? "bg-unclear border-ink text-ink"
                    : "bg-sheet border-ink-soft text-ink hover:border-ink"
                }`}
              >
                <span>ASAP</span>
                <span aria-hidden="true" className="text-[18px] leading-none">
                  ▾
                </span>
              </button>
              .”
            </p>

            <p className="mt-8 text-[18px] font-bold text-ink">
              If you pick one without asking, you may build it twice.
            </p>
          </div>

          <div className="lg:col-span-6">
            <Sheet
              key={active.id}
              id="vague-meanings-panel"
              folded={false}
              className="p-6 sm:p-8 animate-sheet-slide"
              aria-live="polite"
            >
              <p className="text-[15px] font-bold text-unclear-ink mb-4">
                “{active.word}” could mean:
              </p>
              <ul className="divide-y divide-rule">
                {active.interpretations.map((item, idx) => (
                  <li key={item.label} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="font-display text-[20px] font-semibold text-ink">
                      <span className="text-ink-soft mr-2.5 tabular-nums">
                        {idx + 1}.
                      </span>
                      {item.label}
                    </p>
                    <p className="mt-1 pl-6 text-[16px] leading-[1.55] text-ink-soft">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </Sheet>
          </div>
        </div>
      </div>
    </section>
  );
}
