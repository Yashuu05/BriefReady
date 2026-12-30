import type { UndoState } from "../../types/workspace";

interface UndoToastProps {
  undoState: UndoState | null;
  onDismiss: () => void;
}

export function UndoToast({ undoState, onDismiss }: UndoToastProps) {
  if (!undoState) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="print-hidden fixed bottom-5 left-5 right-5 sm:right-auto z-50 max-w-[420px] bg-ink text-sheet px-4 py-3 rounded-[8px] border-[1.5px] border-ink shadow-[0_4px_0_0_rgba(43,24,48,0.28)] flex items-center justify-between gap-4"
    >
      <span className="text-[15px] leading-snug">{undoState.message}</span>
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            undoState.onUndo();
            onDismiss();
          }}
          className="min-h-[36px] px-2 text-[15px] font-bold text-confirmed underline underline-offset-4 cursor-pointer"
        >
          Undo
        </button>
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="min-h-[36px] min-w-[28px] text-[16px] font-bold text-sheet/75 hover:text-sheet cursor-pointer"
        >
          ×
        </button>
      </div>
    </div>
  );
}
