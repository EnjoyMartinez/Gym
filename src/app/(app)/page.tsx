import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { getDashboardData } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export default async function HomePage() {
  const { locale } = await getDictionary();
  const data = await getDashboardData(locale);

  return (
    <DashboardClient
      metrics={data.metrics}
      trend={data.trend}
      summary={data.dailyTotals}
      widgets={data.dashboardWidgets}
      todaysMeals={data.todaysMeals}
      macroBreakdown={data.macroBreakdown}
      favoritesQuick={data.favoritesQuick}
      recentQuick={data.recentQuick}
      remaining={data.remaining}
    />
  );
}
