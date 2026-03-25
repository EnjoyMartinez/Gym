import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-12 w-full rounded-2xl border border-stroke bg-white/[0.045] px-4 text-sm text-text placeholder:text-muted",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] outline-none transition duration-200",
        "hover:border-[var(--color-stroke-strong)] hover:bg-white/[0.06]",
        "focus:border-primary/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-primary/20",
        className
      )}
      {...props}
    />
  );
}
