"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, History, Home, PlusSquare, Settings } from "lucide-react";

import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import type { NavItem } from "@/types/common";

const iconMap = {
  home: Home,
  history: History,
  plus: PlusSquare,
  book: BookOpen,
  settings: Settings
};

export function BottomNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="app-panel glass-ring mx-auto flex max-w-xl items-center justify-between rounded-[2rem] px-2 py-2 shadow-[0_24px_60px_rgba(2,8,23,0.46)]">
        {items.map((item) => {
          const Icon = iconMap[item.icon];
          const active = pathname === item.href || (item.href !== routes.home && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-16 flex-1 flex-col items-center gap-1 rounded-[1.4rem] px-3 py-2 text-[11px] font-medium transition duration-200",
                active ? "bg-white/10 text-text shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]" : "text-muted hover:bg-white/[0.04] hover:text-text"
              )}
            >
              <Icon className={cn("h-5 w-5 transition-transform duration-200", active && "scale-105 text-primary")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
