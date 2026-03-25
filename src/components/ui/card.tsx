import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  children
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <section className={cn("app-panel glass-ring rounded-[var(--radius-panel)] p-5 md:p-6", className)}>{children}</section>;
}
