import { useState } from "react";
import {
  BRIEF_FIELDS,
  CHECKLIST_ITEMS,
  CLIENT_QUESTIONS,
} from "../../data/content";
import { Tabs } from "../ui/Tabs";

const OUTPUT_TABS = [
  { id: "brief", label: "Project brief" },
  { id: "checklist", label: "Checklist" },
  { id: "questions", label: "Client questions" },
];

export function Outputs() {
  const [activeTab, setActiveTab] = useState<string>("brief");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const handleCopyQuestions = async () => {
    const text = CLIENT_QUESTIONS.map((q, idx) => `${idx + 1}. ${q}`).join(
      "\n"
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <section
      id="outputs"
      aria-labelledby="outputs-heading"
      className="py-[72px] lg:py-[120px] border-t border-rule scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-[700px] mb-10">
          <h2
            id="outputs-heading"
            className="font-display font-extrabold text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink"
          >
            Walk into the next call prepared.
          </h2>
          <p className="mt-4 text-[17px] sm:text-[18px] leading-[1.6] text-ink-soft">
            The analysis turns into three practical documents for the restaurant
            example.
          </p>
        </div>

        <div className="max-w-[920px]">
          <Tabs
            tabs={OUTPUT_TABS}
            activeId={activeTab}
            onChange={(id) => {
              setActiveTab(id);
              setCopyStatus("idle");
            }}
            ariaLabel="Output documents"
            variant="folder"
            idPrefix="outputs"
          />

          <div
            key={activeTab}
            id={`outputs-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`outputs-tab-${activeTab}`}
            className="doc-sheet-flat rounded-tl-none p-6 sm:p-10 animate-sheet-slide"
          >
            {activeTab === "brief" && (
              <div>
                <p className="text-[14px] font-bold text-ink-soft mb-5">
                  Draft project brief
                </p>
                <dl className="divide-y divide-rule">
                  {BRIEF_FIELDS.map((field) => (
                    <div
                      key={field.label}
                      className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <dt className="text-[15px] font-bold text-ink-soft">
                        {field.label}
                      </dt>
                      <dd className="text-[18px] text-ink">
                        {field.status === "missing" ? (
                          <span className="inline-flex items-center px-3 py-1 border-2 border-dashed border-missing rounded-[10px] text-[15px] font-bold text-missing">
                            {field.value}
                          </span>
                        ) : (
                          <span className="font-bold">{field.value}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {activeTab === "checklist" && (
              <div>
                <p className="text-[14px] font-bold text-ink-soft mb-5">
                  Confirmed deliverables only
                </p>
                <ul className="space-y-3">
                  {CHECKLIST_ITEMS.map((entry) => (
                    <li
                      key={entry.item}
                      className="flex items-center justify-between gap-4 p-4 border-[1.5px] border-ink rounded-[6px] bg-paper/50"
                    >
                      <span className="flex items-center gap-3 text-[18px] font-bold text-ink">
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-[3px] border-[1.5px] border-confirmed-ink bg-confirmed inline-flex items-center justify-center shrink-0"
                        >
                          <svg viewBox="0 0 14 14" className="w-3.5 h-3.5">
                            <path
                              d="M2.5 7.5 L5.5 10.5 L11.5 3.5"
                              fill="none"
                              stroke="var(--color-ink)"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        {entry.item}
                      </span>
                      <span className="text-[14px] font-bold text-confirmed-ink shrink-0">
                        {entry.status}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-[15px] text-ink-soft">
                  Unconfirmed items stay out of the deliverables checklist until
                  the client answers.
                </p>
              </div>
            )}

            {activeTab === "questions" && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <p className="text-[14px] font-bold text-ink-soft">
                    Prioritized questions to send yourself
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyQuestions}
                    className="btn-pill bg-sheet text-ink px-5 py-2 text-[15px] self-start sm:self-auto"
                  >
                    {copyStatus === "copied" ? "Copied" : "Copy questions"}
                  </button>
                </div>

                {copyStatus === "error" && (
                  <p
                    role="alert"
                    className="mb-4 text-[15px] font-bold text-missing"
                  >
                    Couldn&apos;t copy. Select the text and copy it yourself.
                  </p>
                )}

                <ol className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CLIENT_QUESTIONS.map((q, idx) => (
                    <li key={q} className="question-slip p-4 sm:p-5">
                      <span className="text-[13px] font-bold text-ink-soft block mb-1.5">
                        Question {idx + 1}
                      </span>
                      <p className="text-[17px] leading-[1.5] text-ink font-bold">
                        {q}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
