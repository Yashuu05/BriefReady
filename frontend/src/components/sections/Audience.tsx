import { useState } from "react";
import { AUDIENCE_ROWS } from "../../data/content";
import { Sheet } from "../ui/Sheet";

export function Audience() {
  const [selectedId, setSelectedId] = useState<string>(AUDIENCE_ROWS[0].id);
  const selected =
    AUDIENCE_ROWS.find((row) => row.id === selectedId) ?? AUDIENCE_ROWS[0];

  return (
    <section
      aria-labelledby="audience-heading"
      className="py-[72px] lg:py-[120px] border-t border-rule"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <h2
          id="audience-heading"
          className="font-display font-extrabold text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink max-w-[680px]"
        >
          Who it is for
        </h2>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div
            role="list"
            className="lg:col-span-6 divide-y divide-rule border-y border-rule"
          >
            {AUDIENCE_ROWS.map((row) => {
              const isActive = row.id === selectedId;
              return (
                <div key={row.id} role="listitem">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedId(row.id)}
                    className={`w-full min-h-[68px] py-4 px-3 -mx-3 rounded-[4px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-left cursor-pointer transition-colors ${
                      isActive
                        ? "bg-confirmed/35 text-ink"
                        : "hover:bg-rule/40 text-ink"
                    }`}
                  >
                    <span className="font-display text-[21px] sm:text-[23px] font-semibold">
                      {row.who}
                    </span>
                    <span className="text-[15px] font-bold text-ink-soft sm:text-right">
                      {row.benefit}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <Sheet
              key={selected.id}
              className="p-6 sm:p-8 lg:p-10 animate-sheet-slide"
              aria-live="polite"
            >
              <p className="text-[14px] font-bold text-ink-soft mb-3">
                Example message for {selected.who.toLowerCase()}
              </p>
              <p className="font-display text-[24px] sm:text-[28px] font-semibold leading-[1.35] text-ink">
                {selected.example}
              </p>
              <p className="mt-5 pt-4 border-t border-rule text-[16px] leading-[1.55] text-ink-soft">
                {selected.note}
              </p>
            </Sheet>
          </div>
        </div>
      </div>
    </section>
  );
}
