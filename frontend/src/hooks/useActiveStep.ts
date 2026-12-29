import { useEffect, useState, type RefObject } from "react";

export function useActiveStep(refs: RefObject<HTMLElement | null>[]): number {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const elements = refs
      .map((r) => r.current)
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = elements.indexOf(entry.target as HTMLElement);
            if (idx >= 0) setActive(idx);
          }
        });
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [refs]);

  return active;
}
