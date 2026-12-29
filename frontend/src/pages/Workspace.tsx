import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";
import { Button } from "../components/ui/Button";
import { Sheet } from "../components/ui/Sheet";

const MAX_CHARS = 3000;

export function Workspace() {
  const [requestText, setRequestText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = requestText.trim();
    if (!trimmed) {
      setError("Paste a client request before analyzing.");
      setSubmitted(false);
      return;
    }
    if (trimmed.length > MAX_CHARS) {
      setError(`Keep the request under ${MAX_CHARS} characters.`);
      setSubmitted(false);
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <a href="#workspace-main" className="skip-link">
        Skip to main content
      </a>

      <Header />

      <main id="workspace-main" className="flex-1 py-12 lg:py-20">
        <div className="max-w-[820px] mx-auto px-5 sm:px-8">
          <Link
            to="/"
            className="text-[15px] font-bold text-ink-soft hover:text-plum underline underline-offset-4"
          >
            Back to overview
          </Link>

          <h1 className="mt-5 font-display font-extrabold text-[36px] sm:text-[48px] leading-[1.06] tracking-[-0.02em] text-ink">
            Create a project brief
          </h1>
          <p className="mt-3 text-[18px] leading-[1.6] text-ink-soft">
            Paste the client&apos;s original message as plain text. Analysis
            connects to the backend API once that service is wired up.
          </p>

          <Sheet className="mt-8 p-6 sm:p-8">
            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="client-request"
                className="block text-[15px] font-bold text-ink mb-2"
              >
                Client request
              </label>
              <textarea
                id="client-request"
                rows={7}
                value={requestText}
                onChange={(e) => {
                  setRequestText(e.target.value);
                  if (error) setError(null);
                  if (submitted) setSubmitted(false);
                }}
                placeholder='Example: "I need a modern restaurant website with online ordering, ASAP."'
                className="w-full p-4 rounded-[6px] border-[1.5px] border-ink bg-paper text-[17px] leading-[1.6] text-ink placeholder:text-ink-soft/75 focus:outline-none focus:ring-[3px] focus:ring-plum focus:ring-offset-2"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[14px] text-ink-soft tabular-nums">
                  {requestText.length} / {MAX_CHARS} characters
                </span>

                <Button type="submit">Analyze Request</Button>
              </div>

              {error && (
                <p role="alert" className="mt-4 text-[15px] font-bold text-missing">
                  {error}
                </p>
              )}

              {submitted && (
                <div
                  role="status"
                  className="mt-5 p-4 border-2 border-dashed border-missing rounded-[10px] bg-paper text-[15px] leading-[1.55] text-ink"
                >
                  <p className="font-bold text-missing mb-1">
                    Backend analysis is not connected yet
                  </p>
                  <p className="text-ink-soft">
                    Your input passed client-side validation. Connect the
                    FastAPI analysis endpoint to populate Confirmed, Unclear and
                    Missing findings here.
                  </p>
                </div>
              )}
            </form>
          </Sheet>
        </div>
      </main>

      <Footer />
    </div>
  );
}
