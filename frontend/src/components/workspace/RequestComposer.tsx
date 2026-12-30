import { useEffect, useRef, useState, type FormEvent } from "react";
import { SAMPLES } from "../../data/samples";
import { Button } from "../ui/Button";
import { Sheet } from "../ui/Sheet";

const MAX_CHARS = 3000;

interface RequestComposerProps {
  value: string;
  onChange: (next: string) => void;
  onAnalyze: () => void;
  errorBanner?: string | null;
  onDismissBanner?: () => void;
}

export function RequestComposer({
  value,
  onChange,
  onAnalyze,
  errorBanner,
  onDismissBanner,
}: RequestComposerProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const overLimit = value.length > MAX_CHARS;

  useEffect(() => {
    if (validationError && value.trim().length > 0 && !overLimit) {
      setValidationError(null);
    }
  }, [value, overLimit, validationError]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim()) {
      setValidationError("Paste a client request before running analysis.");
      textareaRef.current?.focus();
      return;
    }
    if (overLimit) {
      setValidationError(`Keep the request under ${MAX_CHARS} characters.`);
      textareaRef.current?.focus();
      return;
    }
    setValidationError(null);
    onAnalyze();
  };

  return (
    <div className="max-w-[820px] mx-auto px-5 sm:px-8 py-10 lg:py-16">
      <h1 className="font-display font-extrabold text-[36px] sm:text-[48px] leading-[1.05] tracking-[-0.025em] text-ink">
        Start a project brief
      </h1>
      <p className="mt-3 text-[17px] sm:text-[18px] leading-[1.6] text-ink-soft max-w-[58ch]">
        Paste a client&apos;s message. We&apos;ll mark what&apos;s clear, vague,
        and missing, then draft questions you can send.
      </p>

      {errorBanner && (
        <div
          role="alert"
          className="mt-6 p-4 border-2 border-dashed border-missing rounded-[10px] bg-sheet flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <p className="text-[15px] font-bold text-missing">
              Analysis could not finish
            </p>
            <p className="text-[15px] text-ink-soft mt-0.5">{errorBanner}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="secondary" onClick={onAnalyze} className="px-4 py-2 text-[14px]">
              Try again
            </Button>
            {onDismissBanner && (
              <button
                type="button"
                onClick={onDismissBanner}
                className="min-h-[44px] px-2 text-[14px] font-bold text-ink-soft hover:text-ink cursor-pointer"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <span className="text-[14px] font-bold text-ink-soft mr-1">
          Try an example:
        </span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => {
              onChange(sample.request);
              setValidationError(null);
              textareaRef.current?.focus();
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full border-[1.5px] border-rule bg-sheet text-[14px] font-bold text-ink hover:border-ink cursor-pointer transition-colors"
          >
            {sample.tab}
          </button>
        ))}
      </div>

      <Sheet className="mt-4 p-6 sm:p-8">
        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="workspace-client-request"
            className="block text-[15px] font-bold text-ink mb-2"
          >
            Client request
          </label>
          <textarea
            ref={textareaRef}
            id="workspace-client-request"
            rows={7}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                handleSubmit(e as unknown as FormEvent);
              }
            }}
            placeholder="Paste email, chat message, or notes here..."
            aria-invalid={Boolean(validationError || overLimit)}
            aria-describedby="workspace-char-counter workspace-privacy-note"
            className="w-full p-4 rounded-[6px] border-[1.5px] border-ink bg-paper text-[17px] leading-[1.6] text-ink placeholder:text-ink-soft/75 focus:outline-none focus:ring-[3px] focus:ring-plum focus:ring-offset-2 resize-y"
          />

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span
                id="workspace-char-counter"
                className={`text-[14px] font-bold tabular-nums ${
                  overLimit ? "text-missing" : "text-ink-soft"
                }`}
              >
                {value.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
              </span>
              <span className="hidden sm:inline text-[13px] text-ink-soft">
                Ctrl + Enter to analyze
              </span>
            </div>

            <Button
              type="submit"
              disabled={overLimit}
              fullWidthMobile
              className={overLimit ? "opacity-50 cursor-not-allowed" : ""}
            >
              Analyze Request
            </Button>
          </div>

          {validationError && (
            <p role="alert" className="mt-3 text-[15px] font-bold text-missing">
              {validationError}
            </p>
          )}

          <p
            id="workspace-privacy-note"
            className="mt-4 pt-4 border-t border-rule text-[14px] leading-[1.55] text-ink-soft"
          >
            Text is sent to the analysis service (Groq / Gemini). Avoid pasting
            passwords or confidential secrets. Nothing is stored after you close
            this tab.
          </p>
        </form>
      </Sheet>
    </div>
  );
}
