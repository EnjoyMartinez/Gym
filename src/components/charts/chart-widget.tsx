"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { Card } from "@/components/ui/card";
import { useTranslations } from "@/lib/i18n/use-translations";
import type { TrendPoint } from "@/types/dashboard";

export function ChartWidget({
  title,
  data
}: {
  title: string;
  data: TrendPoint[];
}) {
  const { t } = useTranslations();

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-sm text-muted">{t.dashboard.weeklyTrendDescription}</p>
      </div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" vertical={false} />
            <XAxis dataKey="label" stroke="#93a5be" tickLine={false} axisLine={false} />
            <YAxis stroke="#93a5be" tickLine={false} axisLine={false} width={34} />
            <Tooltip
              contentStyle={{
                background: "rgba(11, 20, 35, 0.96)",
                border: "1px solid rgba(148, 163, 184, 0.14)",
                borderRadius: "20px",
                color: "#f8fafc",
                boxShadow: "0 18px 40px rgba(2, 8, 23, 0.34)"
              }}
            />
            <Line type="monotone" dataKey="calories" stroke="var(--metric-calories)" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 0 }} />
            <Line type="monotone" dataKey="protein" stroke="var(--metric-protein)" strokeWidth={2.25} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
