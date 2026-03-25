import { Card } from "@/components/ui/card";
import { useTranslations } from "@/lib/i18n/use-translations";
import { formatNumber } from "@/lib/utils/format";
import type { ProgressMetric } from "@/types/dashboard";

export function ProgressWidget({
  title,
  metrics
}: {
  title: string;
  metrics: ProgressMetric[];
}) {
  const { t } = useTranslations();

  return (
    <Card className="space-y-5 rounded-[1.8rem]">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{title}</h2>
        <span className="rounded-full border border-stroke bg-white/[0.04] px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-muted">{t.settings.dailyGoals}</span>
      </div>
      <div className="space-y-4">
        {metrics.map((metric) => {
          const progress = Math.min((metric.current / metric.target) * 100, 100);

          return (
            <div key={metric.label} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">{metric.label}</span>
                <span className="font-medium text-text">
                  {formatNumber(metric.current)} / {formatNumber(metric.target)}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="h-full rounded-full shadow-[0_0_16px_rgba(255,255,255,0.08)] transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: metric.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
