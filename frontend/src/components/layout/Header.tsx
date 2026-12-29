import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ButtonLink } from "../ui/Button";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#outputs", label: "Outputs" },
  { href: "#questions", label: "Questions" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 bg-paper/95 backdrop-blur-xs transition-colors ${
        scrolled ? "border-b border-rule" : "border-b border-transparent"
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between gap-4">
        <Link
          to="/"
          className="font-display text-[24px] font-extrabold tracking-tight text-ink whitespace-nowrap"
        >
          Brief<span className="logo-highlight">Ready</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-[16px] font-bold text-ink hover:text-plum transition-colors py-2"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <ButtonLink to="/workspace" className="px-5 py-2.5 text-[15px]">
            Create Project Brief
          </ButtonLink>
        </nav>

        {/* Mobile menu button */}
        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-sheet"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden min-h-[44px] min-w-[44px] px-4 rounded-full border-[1.5px] border-ink bg-sheet text-ink text-[15px] font-bold cursor-pointer"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile full-width sheet */}
      {menuOpen && (
        <div
          id="mobile-nav-sheet"
          role="dialog"
          aria-label="Navigation menu"
          className="md:hidden border-b-[1.5px] border-ink bg-paper px-5 pb-6 pt-2"
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col divide-y divide-rule">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3.5 text-[18px] font-bold text-ink hover:text-plum"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <ButtonLink
                to="/workspace"
                onClick={() => setMenuOpen(false)}
                className="w-full"
              >
                Create Project Brief
              </ButtonLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
