"use client";

import { cn } from "@/lib/utils/cn";

type TabItem = {
  key: string;
  label: string;
};

export function Tabs({
  items,
  value,
  onChange
}: {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="surface-soft inline-flex rounded-2xl p-1">
      {items.map((item) => {
        const active = item.key === value;

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(
              "rounded-[1rem] px-4 py-2 text-sm font-medium transition duration-200",
              active ? "bg-white/10 text-text shadow-[0_8px_18px_rgba(2,8,23,0.16)]" : "text-muted hover:text-text"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
