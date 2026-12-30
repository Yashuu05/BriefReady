import { useState, type FormEvent } from "react";
import type {
  DeliverableItem,
  PendingDeliverableItem,
} from "../../types/workspace";
import { toPlainChecklist } from "../../utils/exporters";

interface ChecklistTabProps {
  deliverables: DeliverableItem[];
  pending: PendingDeliverableItem[];
  onToggle: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onAdd: (text: string) => void;
  onConfirmPending: (item: PendingDeliverableItem) => void;
}

export function ChecklistTab({
  deliverables,
  pending,
  onToggle,
  onUpdateText,
  onDelete,
  onAdd,
  onConfirmPending,
}: ChecklistTabProps) {
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAdd(newText.trim());
    setNewText("");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        toPlainChecklist(deliverables, pending)
      );
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <div className="space-y-7">
      <section aria-labelledby="agreed-deliverables-heading">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3
            id="agreed-deliverables-heading"
            className="font-display text-[20px] font-bold text-confirmed-ink"
          >
            Agreed deliverables ({deliverables.length})
          </h3>
        </div>

        {deliverables.length === 0 ? (
          <p className="text-[15px] text-ink-soft italic">
            No confirmed deliverables yet. Confirm an item below or add one
            manually.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {deliverables.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <li
                  key={item.id}
                  className="p-3.5 border-[1.5px] border-ink rounded-[6px] bg-paper/50 flex items-center justify-between gap-3"
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!editingText.trim()) return;
                        onUpdateText(item.id, editingText.trim());
                        setEditingId(null);
                      }}
                      className="flex-1 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="flex-1 px-2.5 py-1 rounded-[4px] border-[1.5px] border-ink bg-sheet text-[15px] text-ink"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="min-h-[34px] px-3 rounded-full bg-plum text-sheet text-[13px] font-bold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[34px] px-2 text-[13px] font-bold text-ink-soft cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => onToggle(item.id)}
                          className="w-5 h-5 accent-plum shrink-0 cursor-pointer"
                        />
                        <span
                          className={`text-[16px] font-bold ${
                            item.checked
                              ? "line-through text-ink-soft"
                              : "text-ink"
                          }`}
                        >
                          {item.text}
                        </span>
                      </label>
                      <div className="print-hidden flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingText(item.text);
                          }}
                          className="min-h-[34px] px-2 text-[13px] font-bold text-ink-soft hover:text-ink cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          aria-label={`Remove ${item.text}`}
                          className="min-h-[34px] px-2 text-[13px] font-bold text-missing hover:underline cursor-pointer"
                        >
                          Del
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <form onSubmit={handleAdd} className="print-hidden mt-3 flex gap-2">
          <label htmlFor="new-deliverable" className="sr-only">
            Add agreed deliverable
          </label>
          <input
            id="new-deliverable"
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Add a confirmed deliverable…"
            className="flex-1 px-3.5 py-2 rounded-[6px] border-[1.5px] border-rule bg-paper text-[15px] text-ink focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            className="btn-pill bg-sheet text-ink px-4 py-1.5 text-[14px]"
          >
            + Add
          </button>
        </form>
      </section>

      {/* Pending confirmation section */}
      <section aria-labelledby="pending-deliverables-heading">
        <h3
          id="pending-deliverables-heading"
          className="font-display text-[19px] font-bold text-missing mb-2"
        >
          Pending confirmation — not agreed yet ({pending.length})
        </h3>
        <p className="text-[14px] text-ink-soft mb-3">
          Unclear and missing items stay out of agreed deliverables until you
          explicitly confirm them.
        </p>

        {pending.length === 0 ? (
          <p className="text-[15px] text-ink-soft italic">
            Nothing pending confirmation.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {pending.map((item) => (
              <li
                key={item.id}
                className="p-3.5 border-2 border-dashed border-missing rounded-[10px] bg-paper/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <p className="text-[16px] font-bold text-ink">{item.text}</p>
                  <p className="text-[14px] text-ink-soft">{item.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onConfirmPending(item)}
                  className="print-hidden min-h-[36px] px-3.5 rounded-full border-[1.5px] border-confirmed-ink bg-confirmed/35 text-[13px] font-bold text-ink hover:bg-confirmed cursor-pointer shrink-0 self-start sm:self-center"
                >
                  Confirm
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="print-hidden pt-4 border-t border-rule flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="btn-pill bg-sheet text-ink px-5 py-2 text-[15px]"
        >
          {copyStatus === "copied" ? "Copied" : "Copy checklist"}
        </button>
        {copyStatus === "error" && (
          <p role="alert" className="text-[14px] font-bold text-missing">
            Couldn&apos;t copy. Select the checklist text manually.
          </p>
        )}
      </div>
    </div>
  );
}
