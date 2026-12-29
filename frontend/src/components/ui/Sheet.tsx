import type { HTMLAttributes, ReactNode } from "react";

interface SheetProps extends HTMLAttributes<HTMLDivElement> {
  folded?: boolean;
  children: ReactNode;
}

export function Sheet({
  folded = true,
  className = "",
  children,
  ...rest
}: SheetProps) {
  return (
    <div
      className={`${folded ? "doc-sheet" : "doc-sheet-flat"} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
