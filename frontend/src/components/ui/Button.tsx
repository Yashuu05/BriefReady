import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

type Variant = "primary" | "secondary" | "ink";

const variantClasses: Record<Variant, string> = {
  primary: "bg-plum text-sheet hover:bg-[#49174B]",
  secondary: "bg-sheet text-ink hover:bg-paper",
  ink: "bg-ink text-sheet hover:bg-[#3A2240]",
};

const baseClasses = "btn-pill px-6 py-3 text-[16px] whitespace-nowrap";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidthMobile?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  fullWidthMobile = false,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${
        fullWidthMobile ? "w-full sm:w-auto" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  fullWidthMobile?: boolean;
  children: ReactNode;
}

export function ButtonLink({
  variant = "primary",
  fullWidthMobile = false,
  className = "",
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={`${baseClasses} ${variantClasses[variant]} ${
        fullWidthMobile ? "w-full sm:w-auto" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

interface AnchorButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  fullWidthMobile?: boolean;
  children: ReactNode;
}

export function AnchorButton({
  variant = "secondary",
  fullWidthMobile = false,
  className = "",
  children,
  ...rest
}: AnchorButtonProps) {
  return (
    <a
      className={`${baseClasses} ${variantClasses[variant]} ${
        fullWidthMobile ? "w-full sm:w-auto" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
}
