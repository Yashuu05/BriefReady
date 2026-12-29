import { useState } from "react";

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
}

export function Accordion({ items }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-rule border-y border-rule">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                id={`accordion-trigger-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`accordion-panel-${item.id}`}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left font-display text-[20px] sm:text-[22px] font-semibold text-ink cursor-pointer hover:text-plum transition-colors"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 w-7 h-7 rounded-full border-[1.5px] border-ink flex items-center justify-center text-[18px] leading-none font-bold"
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>
            </h3>
            <div
              id={`accordion-panel-${item.id}`}
              role="region"
              aria-labelledby={`accordion-trigger-${item.id}`}
              hidden={!isOpen}
              className="pb-5 pr-8 text-[17px] leading-[1.6] text-ink-soft"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
