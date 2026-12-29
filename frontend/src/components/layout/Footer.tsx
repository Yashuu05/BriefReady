export function Footer() {
  return (
    <footer className="bg-paper border-t border-rule">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-ink-soft">
          <span className="font-display text-[19px] font-extrabold text-ink">
            Brief<span className="logo-highlight">Ready</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Team chillalyash2005</span>
          <span aria-hidden="true">·</span>
          <span>Built for Code of Duty</span>
        </div>

        <a
          href="https://github.com/Yashuu05/BriefReady"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[15px] font-bold text-ink underline decoration-2 underline-offset-4 hover:text-plum transition-colors self-start sm:self-auto"
        >
          GitHub repository
        </a>
      </div>
    </footer>
  );
}
