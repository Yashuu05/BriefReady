import { useEffect, useState } from "react";
import { Sheet } from "../ui/Sheet";

interface WorkflowProgressProps {
  originalRequest: string;
  onCancel: () => void;
}

const PROGRESS_STEPS = [
  {
    title: "1. Reading the request",
    detail: "Finding clear, vague, and missing details",
  },
  {
    title: "2. Drafting questions",
    detail: "Prioritizing what to ask your client",
  },
  {
    title: "3. Verifying quotes",
    detail: "Checking every evidence link against the original message",
  },
];

export function WorkflowProgress({
  originalRequest,
  onCancel,
}: WorkflowProgressProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const activeIndex = elapsedSeconds < 3 ? 0 : elapsedSeconds < 7 ? 1 : 2;

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6">
          <Sheet className="p-6 sm:p-8 opacity-90">
            <p className="text-[14px] font-bold text-ink-soft mb-3">
              From the client (locked while analyzing)
            </p>
            <p className="text-[20px] sm:text-[23px] leading-[1.7] text-ink whitespace-pre-wrap">
              “{originalRequest}”
            </p>
          </Sheet>
        </div>

        <div className="lg:col-span-6">
          <Sheet folded={false} className="p-6 sm:p-8" aria-live="polite">
            <h1 className="font-display text-[26px] sm:text-[30px] font-extrabold text-ink">
              Checking your request…
            </h1>
            <p className="mt-1 text-[15px] text-ink-soft">
              Working on this request across the requirement pipeline.
            </p>

            <ol className="mt-6 space-y-5">
              {PROGRESS_STEPS.map((step, idx) => {
                const isDone = idx < activeIndex;
                const isActive = idx === activeIndex;
                return (
                  <li key={step.title} className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className={`mt-1 w-4 h-4 rounded-full shrink-0 border-2 ${
                        isDone
                          ? "bg-confirmed border-confirmed-ink"
                          : isActive
                            ? "bg-plum border-plum workflow-dot-active"
                            : "bg-paper border-rule"
                      }`}
                    />
                    <div>
                      <p
                        className={`text-[17px] font-bold leading-snug ${
                          isActive || isDone ? "text-ink" : "text-ink-soft"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-[15px] text-ink-soft mt-0.5">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {elapsedSeconds >= 10 && (
              <p className="mt-5 p-3 rounded-[6px] border border-unclear-ink bg-unclear/20 text-[14px] text-ink">
                This is taking longer than usual. You can wait or cancel and try
                again.
              </p>
            )}

            <div className="mt-6 pt-5 border-t border-rule flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onCancel}
                className="btn-pill bg-sheet text-ink px-5 py-2 text-[14px]"
              >
                Cancel
              </button>
              <span className="text-[14px] font-bold text-ink-soft tabular-nums">
                Elapsed: {elapsedSeconds}s
              </span>
            </div>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
