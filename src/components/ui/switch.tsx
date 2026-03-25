"use client";

import { cn } from "@/lib/utils/cn";

export function Switch({
  checked,
  onCheckedChange
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-7 w-12 items-center rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition duration-200 focus-visible:ring-2 focus-visible:ring-primary/30",
        checked ? "border-primary/60 bg-primary/25" : "border-stroke bg-white/[0.045] hover:bg-white/[0.08]"
      )}
    >
      <span
        className={cn(
          "absolute left-1 h-5 w-5 rounded-full bg-white shadow-[0_4px_14px_rgba(2,8,23,0.22)] transition-transform duration-200",
          checked && "translate-x-5 bg-[var(--color-primary-strong)]"
        )}
      />
    </button>
  );
}
