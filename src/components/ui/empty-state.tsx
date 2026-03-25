import { Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";

export function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="flex min-h-52 flex-col items-center justify-center rounded-[1.75rem] text-center">
      <div className="mb-4 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-3 text-primary shadow-[0_10px_24px_rgba(104,168,255,0.16)]">
        <Sparkles className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>
    </Card>
  );
}
