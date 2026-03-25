"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Card } from "@/components/ui/card";
import { useTranslations } from "@/lib/i18n/use-translations";
import type { MacroBreakdownPoint } from "@/types/dashboard";

export function MacroDonutWidget({
  title,
  data
}: {
  title: string;
  data: MacroBreakdownPoint[];
}) {
  const { t } = useTranslations();

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-sm text-muted">{t.dashboard.macrosBreakdownDescription}</p>
      </div>
      <div className="grid items-center gap-4 md:grid-cols-[220px,1fr]">
        <div className="mx-auto h-52 w-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={56} outerRadius={86} paddingAngle={4} stroke="none">
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            <Tooltip
              contentStyle={{
                background: "rgba(11, 20, 35, 0.96)",
                border: "1px solid rgba(148, 163, 184, 0.14)",
                borderRadius: "20px",
                color: "#f8fafc",
                boxShadow: "0 18px 40px rgba(2, 8, 23, 0.34)"
              }}
            />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center justify-between rounded-2xl border border-stroke bg-white/[0.05] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-sm">{entry.name}</span>
              </div>
              <span className="text-sm font-medium text-muted">{Math.round(entry.value)} kcal</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
