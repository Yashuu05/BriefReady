import { useRef, useState } from "react";
import { STEPS } from "../../data/content";
import { useActiveStep } from "../../hooks/useActiveStep";
import { Sheet } from "../ui/Sheet";

function StepVisual({ stepIndex }: { stepIndex: number }) {
  const [hoveredId, setHoveredId] = useState<"website" | "modern">("modern");
  const [copied, setCopied] = useState(false);

  if (stepIndex === 0) {
    return (
      <Sheet key="step-1" className="p-6 sm:p-8 animate-sheet-slide">
        <p className="text-[14px] font-bold text-ink-soft mb-3">
          Paste client message
        </p>
        <div className="border-[1.5px] border-ink rounded-[6px] bg-paper p-4 sm:p-5 min-h-[168px] flex flex-col justify-between">
          <div className="space-y-2 text-[17px] leading-[1.55] text-ink">
            <p className="animate-line-in">
              I need a modern restaurant website
            </p>
            <p
              className="animate-line-in"
              style={{ animationDelay: "120ms" }}
            >
              with online ordering, ASAP.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between gap-3">
            <span className="text-[13px] font-bold text-ink-soft">
              Plain text from chat or email
            </span>
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full border-[1.5px] border-ink bg-plum text-sheet text-[13px] font-bold">
              Analyze Request
            </span>
          </div>
        </div>
      </Sheet>
    );
  }

  if (stepIndex === 1) {
    return (
      <Sheet key="step-2" className="p-6 sm:p-8 animate-sheet-slide">
        <p className="text-[14px] font-bold text-ink-soft mb-3">
          Evidence links to the original words
        </p>
        <div className="border-b border-rule pb-4 mb-4 text-[19px] leading-[1.8] text-ink">
          “I need a{" "}
          <span
            className={`px-1 rounded-[3px] transition-colors ${
              hoveredId === "modern"
                ? "underline decoration-wavy decoration-unclear decoration-[3px] underline-offset-4 bg-unclear/25"
                : "underline decoration-wavy decoration-unclear decoration-[2.5px] underline-offset-4"
            }`}
          >
            modern
          </span>{" "}
          <span
            className={`px-1 rounded-[3px] transition-colors ${
              hoveredId === "website"
                ? "bg-confirmed"
                : "bg-confirmed/55"
            }`}
          >
            restaurant website
          </span>{" "}
          with online ordering, ASAP.”
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onMouseEnter={() => setHoveredId("website")}
            onFocus={() => setHoveredId("website")}
            onClick={() => setHoveredId("website")}
            className={`min-h-[44px] w-full text-left px-3.5 py-2 rounded-[6px] border-[1.5px] cursor-pointer transition-colors ${
              hoveredId === "website"
                ? "border-confirmed-ink bg-confirmed/20"
                : "border-rule hover:border-ink"
            }`}
          >
            <span className="text-[13px] font-bold text-confirmed-ink block">
              Confirmed
            </span>
            <span className="text-[15px] font-bold text-ink">
              Restaurant website — “restaurant website”
            </span>
          </button>
          <button
            type="button"
            onMouseEnter={() => setHoveredId("modern")}
            onFocus={() => setHoveredId("modern")}
            onClick={() => setHoveredId("modern")}
            className={`min-h-[44px] w-full text-left px-3.5 py-2 rounded-[6px] border-[1.5px] cursor-pointer transition-colors ${
              hoveredId === "modern"
                ? "border-unclear-ink bg-unclear/20"
                : "border-rule hover:border-ink"
            }`}
          >
            <span className="text-[13px] font-bold text-unclear-ink block">
              Unclear
            </span>
            <span className="text-[15px] font-bold text-ink">
              Design style — “modern”
            </span>
          </button>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet key="step-3" className="p-6 sm:p-8 animate-sheet-slide">
      <p className="text-[14px] font-bold text-ink-soft mb-3">
        Edit your draft, then copy
      </p>
      <div className="space-y-3 text-[16px] leading-[1.55] text-ink">
        <div className="p-3 border border-rule rounded-[4px] bg-paper/60">
          <span className="text-[13px] font-bold text-ink-soft block">
            Goal
          </span>
          Restaurant website with online ordering
        </div>
        <div className="p-3 border-[1.5px] border-plum rounded-[4px] bg-sheet">
          <span className="text-[13px] font-bold text-plum block">
            Delivery note (editable)
          </span>
          Target launch date: Friday, 15 January
          <span
            aria-hidden="true"
            className="inline-block w-[2px] h-4 bg-plum ml-1 align-middle"
          />
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          }}
          className="btn-pill bg-sheet text-ink px-5 py-2 text-[14px]"
        >
          {copied ? "Copied" : "Copy brief"}
        </button>
      </div>
    </Sheet>
  );
}

export function HowItWorks() {
  const step0Ref = useRef<HTMLDivElement>(null);
  const step1Ref = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLDivElement>(null);
  const refs = [step0Ref, step1Ref, step2Ref];
  const activeStep = useActiveStep(refs);
  const [manualStep, setManualStep] = useState<number | null>(null);

  const displayStep = manualStep ?? activeStep;

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="py-[72px] lg:py-[120px] border-t border-rule scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <h2
          id="how-heading"
          className="font-display font-extrabold text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink max-w-[680px]"
        >
          How it works
        </h2>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Steps stacked on left */}
          <ol className="lg:col-span-6 space-y-10 lg:space-y-24">
            {STEPS.map((step, idx) => {
              const isActive = displayStep === idx;
              return (
                <li
                  key={step.number}
                  className="list-none"
                >
                  <div
                    ref={refs[idx]}
                    onClick={() => setManualStep(idx)}
                    onMouseEnter={() => setManualStep(idx)}
                    className={`border-l-[3px] pl-6 py-2 transition-colors cursor-pointer ${
                      isActive ? "border-plum" : "border-rule hover:border-ink"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setManualStep(idx)}
                      className="text-left w-full cursor-pointer"
                    >
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border-[1.5px] font-display text-[15px] font-extrabold mb-3 ${
                          isActive
                            ? "bg-ink text-sheet border-ink"
                            : "bg-sheet text-ink border-ink"
                        }`}
                      >
                        {step.number}
                      </span>
                      <h3 className="font-display text-[24px] font-semibold leading-[1.25] text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-[17px] sm:text-[18px] leading-[1.6] text-ink-soft max-w-[44ch]">
                        {step.text}
                      </p>
                    </button>
                  </div>

                  {/* Mobile inline visual directly under each step */}
                  <div className="mt-6 lg:hidden">
                    <StepVisual stepIndex={idx} />
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Desktop sticky visual on right */}
          <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-28">
            <StepVisual stepIndex={displayStep} />
          </div>
        </div>
      </div>
    </section>
  );
}
