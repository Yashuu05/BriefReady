import { useState } from "react";
import { MarkupDemo } from "../demo/MarkupDemo";
import { AnchorButton, ButtonLink } from "../ui/Button";

export function Hero() {
  const [replayKey, setReplayKey] = useState(0);

  const handleSeeExample = () => {
    const el = document.getElementById("demo");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setReplayKey((k) => k + 1);
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-10 pb-[72px] lg:pt-16 lg:pb-[120px]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-[920px] mb-12 lg:mb-14">
          <h1
            id="hero-heading"
            className="font-display font-extrabold text-[42px] sm:text-[58px] lg:text-[72px] leading-[1.02] tracking-[-0.025em] text-ink"
          >
            Know what your client meant before you build.
          </h1>

          <div className="mt-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <p className="text-[17px] sm:text-[18px] leading-[1.6] text-ink-soft max-w-[54ch]">
              Paste a client&apos;s request. BriefReady shows what is clear,
              what is vague and what is missing, then drafts a brief you can
              edit.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <ButtonLink to="/workspace" fullWidthMobile>
                Create Project Brief
              </ButtonLink>
              <AnchorButton
                href="#demo"
                variant="secondary"
                fullWidthMobile
                onClick={(e) => {
                  e.preventDefault();
                  handleSeeExample();
                }}
              >
                See an example
              </AnchorButton>
            </div>
          </div>
        </div>

        <MarkupDemo
          replayKey={replayKey}
          onReplay={() => setReplayKey((k) => k + 1)}
        />
      </div>
    </section>
  );
}
