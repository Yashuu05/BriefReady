import { FAQ_ITEMS, TRUST_STATEMENTS } from "../../data/content";
import { Accordion } from "../ui/Accordion";

export function Trust() {
  return (
    <section
      id="questions"
      aria-labelledby="trust-heading"
      className="py-[72px] lg:py-[120px] border-t border-rule scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h2
              id="trust-heading"
              className="font-display font-extrabold text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink"
            >
              It asks. It doesn&apos;t guess.
            </h2>

            <ul className="mt-8 divide-y divide-rule border-y border-rule">
              {TRUST_STATEMENTS.map((statement) => (
                <li
                  key={statement}
                  className="py-5 text-[18px] leading-[1.55] font-bold text-ink"
                >
                  {statement}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <Accordion items={FAQ_ITEMS} />
          </div>
        </div>
      </div>
    </section>
  );
}
