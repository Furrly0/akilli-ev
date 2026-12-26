import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-button px-6 font-semibold transition-colors";

const variants = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-primary text-primary hover:bg-secondary",
  // Koyu zemin ya da fotoğraf üstünde
  light: "bg-surface text-text hover:bg-secondary",
  lightOutline: "border border-on-dark text-on-dark hover:bg-on-dark hover:text-text",
};

const disabledStyle =
  "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-secondary disabled:text-muted";

type Variant = keyof typeof variants;

// Başka sayfaya götüren düğme
export function ButtonLink(props: { href: string; variant?: Variant; children: ReactNode }) {
  const { href, variant = "primary", children } = props;
  return (
    <Link href={href} className={`${base} ${variants[variant]}`}>
      {children}
    </Link>
  );
}

// Sayfada bir iş yapan düğme (form gönderme, panel kontrolü)
export function Button({
  variant = "primary",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={`${base} ${variants[variant]} ${disabledStyle}`} {...rest} />;
}
