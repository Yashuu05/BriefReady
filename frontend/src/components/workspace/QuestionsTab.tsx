import { useState, type FormEvent } from "react";
import type {
  QuestionPriority,
  QuestionsByPriority,
} from "../../types/workspace";
import { toPlainQuestions } from "../../utils/exporters";

interface QuestionsTabProps {
  questions: QuestionsByPriority;
  onUpdateQuestion: (
    priority: QuestionPriority,
    index: number,
    text: string
  ) => void;
  onMoveQuestion: (
    from: QuestionPriority,
    index: number,
    to: QuestionPriority
  ) => void;
  onDeleteQuestion: (priority: QuestionPriority, index: number) => void;
  onAddQuestion: (priority: QuestionPriority, text: string) => void;
}

const GROUPS: { key: QuestionPriority; title: string; subtitle: string }[] = [
  {
    key: "high_priority",
    title: "High priority",
    subtitle: "Blocking scope, core features, or deadline decisions.",
  },
  {
    key: "important",
    title: "Important",
    subtitle: "Design direction, content ownership, and workflow details.",
  },
  {
    key: "additional",
    title: "Additional",
    subtitle: "Helpful context questions for smoother alignment.",
  },
];

export function QuestionsTab({
  questions,
  onUpdateQuestion,
  onMoveQuestion,
  onDeleteQuestion,
  onAddQuestion,
}: QuestionsTabProps) {
  const [editing, setEditing] = useState<{
    priority: QuestionPriority;
    index: number;
    text: string;
  } | null>(null);
  const [addingPriority, setAddingPriority] =
    useState<QuestionPriority | null>(null);
  const [newQuestion, setNewQuestion] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [copiedGroup, setCopiedGroup] = useState<QuestionPriority | null>(null);

  const totalCount =
    questions.high_priority.length +
    questions.important.length +
    questions.additional.length;

  const handleCopyAll = async () => {
    const text = toPlainQuestions(questions);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
    }
  };

  const handleCopyGroup = async (key: QuestionPriority) => {
    const text = questions[key]
      .map((q, idx) => `${idx + 1}. ${q}`)
      .join("\n");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedGroup(key);
      window.setTimeout(() => setCopiedGroup(null), 1800);
    } catch {
      setCopyStatus("error");
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!addingPriority || !newQuestion.trim()) return;
    onAddQuestion(addingPriority, newQuestion.trim());
    setNewQuestion("");
    setAddingPriority(null);
  };

  return (
    <div className="space-y-7">
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] font-bold text-ink-soft">
          {totalCount} {totalCount === 1 ? "question" : "questions"} ready to
          review before sending yourself
        </p>
        <button
          type="button"
          onClick={handleCopyAll}
          disabled={totalCount === 0}
          className={`btn-pill bg-plum text-sheet px-5 py-2 text-[15px] ${
            totalCount === 0 ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {copyStatus === "copied" ? "Copied" : "Copy questions"}
        </button>
      </div>

      {copyStatus === "error" && (
        <p role="alert" className="text-[14px] font-bold text-missing">
          Couldn&apos;t copy. Select the text below and copy manually.
        </p>
      )}

      {totalCount === 0 && (
        <div className="p-4 border-2 border-dashed border-rule rounded-[8px] text-[15px] text-ink-soft">
          No unclear or missing items were flagged. You can still add your own
          question below.
        </div>
      )}

      {GROUPS.map((group) => {
        const items = questions[group.key];
        return (
          <section key={group.key} aria-labelledby={`q-group-${group.key}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3
                  id={`q-group-${group.key}`}
                  className="font-display text-[20px] font-bold text-ink"
                >
                  {group.title} ({items.length})
                </h3>
                <p className="text-[13px] text-ink-soft">{group.subtitle}</p>
              </div>
              <div className="print-hidden flex items-center gap-3">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCopyGroup(group.key)}
                    className="text-[13px] font-bold text-ink-soft hover:text-ink underline underline-offset-4 cursor-pointer"
                  >
                    {copiedGroup === group.key ? "Copied" : "Copy group"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAddingPriority(group.key);
                    setNewQuestion("");
                  }}
                  className="text-[13px] font-bold text-ink hover:text-plum underline underline-offset-4 cursor-pointer"
                >
                  + Add question
                </button>
              </div>
            </div>

            {items.length > 0 && (
              <ol className="space-y-3">
                {items.map((text, idx) => {
                  const isEditing =
                    editing?.priority === group.key && editing.index === idx;
                  return (
                    <li key={`${group.key}-${idx}`} className="question-slip p-4">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!editing.text.trim()) return;
                            onUpdateQuestion(
                              group.key,
                              idx,
                              editing.text.trim()
                            );
                            setEditing(null);
                          }}
                          className="space-y-2.5"
                        >
                          <textarea
                            rows={2}
                            value={editing.text}
                            onChange={(e) =>
                              setEditing({ ...editing, text: e.target.value })
                            }
                            className="w-full p-2.5 rounded-[4px] border-[1.5px] border-ink bg-paper text-[15px] text-ink"
                            autoFocus
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditing(null)}
                              className="min-h-[34px] px-2.5 text-[13px] font-bold text-ink-soft cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="btn-pill bg-plum text-sheet px-4 py-1 text-[13px]"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <span className="text-[12px] font-bold text-ink-soft block mb-1">
                              Question {idx + 1}
                            </span>
                            <p className="text-[16px] leading-[1.55] font-bold text-ink">
                              {text}
                            </p>
                          </div>

                          <div className="print-hidden flex flex-wrap items-center gap-2 shrink-0">
                            <label
                              htmlFor={`move-${group.key}-${idx}`}
                              className="sr-only"
                            >
                              Move question priority
                            </label>
                            <select
                              id={`move-${group.key}-${idx}`}
                              value={group.key}
                              onChange={(e) =>
                                onMoveQuestion(
                                  group.key,
                                  idx,
                                  e.target.value as QuestionPriority
                                )
                              }
                              className="min-h-[34px] px-2 rounded-[4px] border border-rule bg-paper text-[12px] font-bold text-ink"
                            >
                              <option value="high_priority">High priority</option>
                              <option value="important">Important</option>
                              <option value="additional">Additional</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                setEditing({
                                  priority: group.key,
                                  index: idx,
                                  text,
                                })
                              }
                              className="min-h-[34px] px-2 text-[13px] font-bold text-ink-soft hover:text-ink cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteQuestion(group.key, idx)}
                              aria-label="Delete question"
                              className="min-h-[34px] px-2 text-[13px] font-bold text-missing hover:underline cursor-pointer"
                            >
                              Del
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            {addingPriority === group.key && (
              <form
                onSubmit={handleAddSubmit}
                className="mt-3 p-4 border-[1.5px] border-plum rounded-[6px] bg-paper space-y-2.5"
              >
                <textarea
                  rows={2}
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Write a concise question for your client…"
                  className="w-full p-2.5 rounded-[4px] border-[1.5px] border-ink bg-sheet text-[15px] text-ink"
                  autoFocus
                  required
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingPriority(null)}
                    className="min-h-[34px] px-3 text-[13px] font-bold text-ink-soft cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-pill bg-plum text-sheet px-4 py-1 text-[13px]"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}
          </section>
        );
      })}
    </div>
  );
}
