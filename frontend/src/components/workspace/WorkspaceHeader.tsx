import { Link } from "react-router-dom";
import type { WorkspacePhase } from "../../types/workspace";
import { DownloadMenu } from "./DownloadMenu";

interface WorkspaceHeaderProps {
  phase: WorkspacePhase;
  isDirty: boolean;
  onRegenerate: () => void;
  onNewRequest: () => void;
  onDownloadMarkdown: () => void;
  onDownloadJson: () => void;
  onPrintPdf: () => void;
}

export function WorkspaceHeader({
  phase,
  isDirty,
  onRegenerate,
  onNewRequest,
  onDownloadMarkdown,
  onDownloadJson,
  onPrintPdf,
}: WorkspaceHeaderProps) {
  const hasResults = phase === "ready";

  return (
    <header className="print-hidden sticky top-0 z-40 bg-paper/95 backdrop-blur-xs border-b border-rule">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/"
            className="font-display text-[22px] sm:text-[24px] font-extrabold tracking-tight text-ink whitespace-nowrap"
          >
            Brief<span className="logo-highlight">Ready</span>
          </Link>
          <span aria-hidden="true" className="text-ink-soft font-bold">
            /
          </span>
          <span className="text-[15px] font-bold text-ink-soft truncate">
            Workspace
          </span>
        </div>

        {hasResults && (
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[13px] font-bold border ${
                isDirty
                  ? "bg-unclear/25 border-unclear-ink text-unclear-ink"
                  : "bg-confirmed/35 border-confirmed-ink text-confirmed-ink"
              }`}
            >
              {isDirty ? "Edited" : "Ready"}
            </span>

            <button
              type="button"
              onClick={onRegenerate}
              className="btn-pill bg-sheet text-ink px-3.5 sm:px-4 py-1.5 text-[14px]"
            >
              Regenerate
            </button>

            <DownloadMenu
              onDownloadMarkdown={onDownloadMarkdown}
              onDownloadJson={onDownloadJson}
              onPrintPdf={onPrintPdf}
            />

            <button
              type="button"
              onClick={onNewRequest}
              className="min-h-[44px] px-2.5 sm:px-3 text-[14px] font-bold text-ink-soft hover:text-plum underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              New
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
