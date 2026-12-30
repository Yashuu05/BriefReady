import { useEffect, useRef, useState } from "react";

interface DownloadMenuProps {
  onDownloadMarkdown: () => void;
  onDownloadJson: () => void;
  onPrintPdf: () => void;
}

export function DownloadMenu({
  onDownloadMarkdown,
  onDownloadJson,
  onPrintPdf,
}: DownloadMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="btn-pill bg-sheet text-ink px-3.5 sm:px-4 py-1.5 text-[14px]"
      >
        <span>Download</span>
        <span aria-hidden="true" className="text-[12px]">
          ▾
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 doc-sheet-flat p-1.5 shadow-[0_6px_0_0_var(--color-ink)] z-50"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDownloadMarkdown();
              setOpen(false);
            }}
            className="w-full min-h-[42px] px-3 py-2 text-left text-[14px] font-bold text-ink rounded-[4px] hover:bg-confirmed/35 cursor-pointer"
          >
            Download Markdown (.md)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDownloadJson();
              setOpen(false);
            }}
            className="w-full min-h-[42px] px-3 py-2 text-left text-[14px] font-bold text-ink rounded-[4px] hover:bg-confirmed/35 cursor-pointer"
          >
            Download JSON (.json)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onPrintPdf();
              setOpen(false);
            }}
            className="w-full min-h-[42px] px-3 py-2 text-left text-[14px] font-bold text-ink rounded-[4px] hover:bg-confirmed/35 cursor-pointer"
          >
            Print / Save as PDF
          </button>
        </div>
      )}
    </div>
  );
}
