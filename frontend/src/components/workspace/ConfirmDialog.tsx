import { useEffect, useRef } from "react";
import { Button } from "../ui/Button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="print-hidden fixed inset-0 z-50 bg-ink/45 flex items-center justify-center p-5"
      role="presentation"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="doc-sheet-flat max-w-[460px] w-full p-6 sm:p-7 shadow-[0_8px_0_0_var(--color-ink)]"
      >
        <h2
          id="confirm-dialog-title"
          className="font-display text-[24px] font-extrabold text-ink"
        >
          {title}
        </h2>
        <p
          id="confirm-dialog-desc"
          className="mt-2.5 text-[16px] leading-[1.6] text-ink-soft"
        >
          {description}
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="btn-pill bg-sheet text-ink px-5 py-2 text-[15px]"
          >
            {cancelLabel}
          </button>
          <Button onClick={onConfirm} className="px-5 py-2 text-[15px]">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
