import { Card } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  helper
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <Card className="space-y-3 rounded-[1.75rem]">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">{label}</p>
      <div className="text-3xl font-semibold tracking-tight text-text md:text-[2rem]">{value}</div>
      {helper ? <p className="text-sm leading-6 text-muted">{helper}</p> : null}
    </Card>
  );
}
