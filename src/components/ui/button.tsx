import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-medium tracking-[0.01em] transition duration-200 disabled:pointer-events-none disabled:opacity-55",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        variant === "primary" &&
          "bg-[linear-gradient(135deg,var(--color-primary-strong),var(--color-primary))] text-slate-950 shadow-[0_12px_28px_rgba(104,168,255,0.32)] hover:-translate-y-px hover:brightness-105 active:translate-y-0 active:scale-[0.985]",
        variant === "secondary" &&
          "surface-soft text-text hover:border-primary/35 hover:bg-white/[0.08] hover:text-white active:scale-[0.985]",
        variant === "ghost" && "text-muted hover:bg-white/6 hover:text-text active:scale-[0.985]",
        className
      )}
      {...props}
    />
  );
}
