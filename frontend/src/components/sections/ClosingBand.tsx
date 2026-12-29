import { ButtonLink } from "../ui/Button";

export function ClosingBand() {
  return (
    <section
      aria-labelledby="closing-heading"
      className="bg-unclear text-ink py-[72px] lg:py-[104px] border-t-[1.5px] border-ink"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 text-center flex flex-col items-center">
        <h2
          id="closing-heading"
          className="font-display font-extrabold text-[34px] sm:text-[48px] lg:text-[56px] leading-[1.05] tracking-[-0.025em] text-ink max-w-[16ch]"
        >
          Got a vague message waiting?
        </h2>
        <div className="mt-8 w-full sm:w-auto">
          <ButtonLink to="/workspace" variant="ink" fullWidthMobile>
            Create Project Brief
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
