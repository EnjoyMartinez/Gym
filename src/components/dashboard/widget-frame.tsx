import { cn } from "@/lib/utils/cn";

export function WidgetFrame({
  children,
  size = "md"
}: {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div
      className={cn(
        size === "sm" && "xl:col-span-1",
        size === "md" && "xl:col-span-1",
        size === "lg" && "xl:col-span-2"
      )}
    >
      {children}
    </div>
  );
}
