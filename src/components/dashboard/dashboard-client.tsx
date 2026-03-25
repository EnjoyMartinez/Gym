"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { Clock3, Flame, Heart, Sparkles, Target } from "lucide-react";

import { MacroDonutWidget } from "@/components/charts/macro-donut-widget";
import { ChartWidget } from "@/components/charts/chart-widget";
import { DashboardCustomizer } from "@/components/dashboard/dashboard-customizer";
import { ProgressWidget } from "@/components/dashboard/progress-widget";
import { WidgetFrame } from "@/components/dashboard/widget-frame";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useTranslations } from "@/lib/i18n/use-translations";
import { round } from "@/lib/nutrition";
import type { MacroBreakdownPoint } from "@/types/dashboard";

type DashboardClientProps = {
  metrics: { key: string; label: string; current: number; target: number; color: string }[];
  trend: { label: string; calories: number; protein: number }[];
  summary: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
  widgets: { widgetKey: string; title: string; description: string; size: "sm" | "md" | "lg"; isVisible: boolean; position: number }[];
  todaysMeals: { id: string; mealType: string; consumedAt: string; totalCalories: number; totalProtein: number }[];
  macroBreakdown: MacroBreakdownPoint[];
  favoritesQuick: { id: string; label: string; type: string; helper: string }[];
  recentQuick: { id: string; label: string; type: string; helper: string }[];
  remaining: { calories: number; protein: number; carbs: number; fat: number };
};

function MacroMiniCard({
  title,
  value,
  helper,
  tint
}: {
  title: string;
  value: string;
  helper: string;
  tint: string;
}) {
  return (
    <Card className="rounded-[1.75rem] p-4">
      <p className="text-[11px] uppercase tracking-[0.22em] text-muted">{title}</p>
      <p className="mt-3 text-3xl font-semibold" style={{ color: tint }}>
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-muted">{helper}</p>
    </Card>
  );
}

export function DashboardClient({
  metrics,
  trend,
  summary,
  widgets,
  todaysMeals,
  macroBreakdown,
  favoritesQuick,
  recentQuick,
  remaining
}: DashboardClientProps) {
  const { locale, t } = useTranslations();

  const widgetMap: Record<string, ReactNode> = {
    "calories-progress": (
      <Card className="overflow-hidden rounded-[2rem] p-0">
        <div className="border-b border-stroke bg-gradient-to-br from-primary/22 via-primary/10 to-transparent p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-muted">{t.common.calories}</p>
              <h3 className="mt-2 text-3xl font-semibold">{Math.round(summary.calories)} kcal</h3>
            </div>
            <div className="rounded-2xl bg-slate-950/30 p-3 text-primary">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{t.dashboard.mainCaloriesDescription}</p>
        </div>
        <div className="p-5">
          <ProgressWidget title={t.dashboard.energyGoal} metrics={metrics.filter((item) => item.key === "calories")} />
        </div>
      </Card>
    ),
    "protein-progress": <ProgressWidget title={t.dashboard.dailyProtein} metrics={metrics.filter((item) => item.key === "protein")} />,
    "carbs-progress": <ProgressWidget title={t.dashboard.dailyCarbs} metrics={metrics.filter((item) => item.key === "carbs")} />,
    "fat-progress": <ProgressWidget title={t.dashboard.dailyFat} metrics={metrics.filter((item) => item.key === "fat")} />,
    "meals-summary": (
      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/5 p-3 text-primary">
            <Clock3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">{t.dashboard.mealsSummary}</h3>
            <p className="text-sm text-muted">{t.dashboard.mealsSummaryDescription}</p>
          </div>
        </div>
        {todaysMeals.length === 0 ? (
          <EmptyState title={t.dashboard.noMealsToday} description={t.dashboard.noMealsTodayDescription} />
        ) : (
          <div className="space-y-3">
            {todaysMeals.map((meal) => (
              <div key={meal.id} className="flex items-center justify-between rounded-3xl border border-stroke bg-white/[0.05] px-4 py-3">
                <div>
                  <p className="font-medium">{meal.mealType}</p>
                  <p className="text-sm text-muted">
                    {new Date(meal.consumedAt).toLocaleTimeString(locale === "gl" ? "gl-ES" : "es-ES", { hour: "2-digit", minute: "2-digit" })} / {round(meal.totalProtein)} g
                  </p>
                </div>
                <div className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  {Math.round(meal.totalCalories)} kcal
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    ),
    "macros-breakdown": (
      <MacroDonutWidget
        title={t.dashboard.macrosBreakdown}
        data={macroBreakdown.length ? macroBreakdown : [{ name: t.common.noData, value: 1, color: "#334155" }]}
      />
    ),
    "weekly-trend": <ChartWidget title={t.dashboard.weeklyTrend} data={trend} />,
    "quick-favorites": (
      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/5 p-3 text-[var(--metric-fat)]">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">{t.dashboard.quickFavorites}</h3>
            <p className="text-sm text-muted">{t.dashboard.quickFavoritesDescription}</p>
          </div>
        </div>
        {favoritesQuick.length === 0 ? (
          <EmptyState title={t.dashboard.noFavorites} description={t.dashboard.noFavoritesDescription} />
        ) : (
          <div className="space-y-3">
            {favoritesQuick.map((favorite) => (
              <div key={favorite.id} className="rounded-3xl border border-stroke bg-white/[0.05] px-4 py-3">
                <p className="font-medium">{favorite.label}</p>
                <p className="mt-1 text-sm text-muted">{favorite.helper}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    ),
    "quick-recents": (
      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/5 p-3 text-[var(--metric-carbs)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">{t.dashboard.quickRecents}</h3>
            <p className="text-sm text-muted">{t.dashboard.quickRecentsDescription}</p>
          </div>
        </div>
        {recentQuick.length === 0 ? (
          <EmptyState title={t.dashboard.noRecents} description={t.dashboard.noRecentsDescription} />
        ) : (
          <div className="space-y-3">
            {recentQuick.map((recent) => (
              <div key={recent.id} className="rounded-3xl border border-stroke bg-white/[0.05] px-4 py-3">
                <p className="font-medium">{recent.label}</p>
                <p className="mt-1 text-sm text-muted">{recent.helper}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    ),
    "remaining-goal": (
      <Card className="space-y-4 overflow-hidden rounded-[2rem] p-0">
        <div className="bg-gradient-to-br from-emerald-400/15 via-transparent to-sky-400/15 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-muted">{t.dashboard.remaining}</p>
              <h3 className="mt-2 text-2xl font-semibold">{Math.round(remaining.calories)} kcal</h3>
            </div>
            <div className="rounded-2xl bg-slate-950/30 p-3 text-emerald-300">
              <Target className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{t.dashboard.remainingDescription}</p>
        </div>
        <div className="grid gap-3 p-5 md:grid-cols-3">
          <div className="rounded-2xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.protein}</p>
            <p className="mt-2 text-xl font-semibold">{round(remaining.protein)} g</p>
          </div>
          <div className="rounded-2xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.carbs}</p>
            <p className="mt-2 text-xl font-semibold">{round(remaining.carbs)} g</p>
          </div>
          <div className="rounded-2xl border border-stroke bg-white/[0.05] p-4">
            <p className="text-sm text-muted">{t.common.fat}</p>
            <p className="mt-2 text-xl font-semibold">{round(remaining.fat)} g</p>
          </div>
        </div>
      </Card>
    )
  };

  return (
    <div className="space-y-6 md:space-y-7">
      <FadeIn>
        <section className="app-panel overflow-hidden rounded-[2.25rem] p-0">
          <div className="bg-[radial-gradient(circle_at_top_left,rgba(96,165,250,0.26),transparent_34%),radial-gradient(circle_at_80%_20%,rgba(45,212,191,0.14),transparent_26%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent)] px-5 py-6 md:px-6 md:py-7">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.28em] text-muted">{t.dashboard.premiumHome}</p>
                <div className="space-y-2">
                  <h1 className="text-3xl font-semibold tracking-tight text-gradient sm:text-4xl">{t.dashboard.configurableDashboard}</h1>
                  <p className="max-w-2xl text-sm leading-6 text-muted">{t.dashboard.intro}</p>
                </div>
              </div>
              <DashboardCustomizer initialWidgets={widgets} />
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <MacroMiniCard title={t.common.calories} value={`${Math.round(summary.calories)}`} helper={t.dashboard.consumedToday} tint="var(--metric-calories)" />
              <MacroMiniCard title={t.common.protein} value={`${round(summary.protein)} g`} helper={t.dashboard.muscleFocus} tint="var(--metric-protein)" />
              <MacroMiniCard title={t.common.carbs} value={`${round(summary.carbs)} g`} helper={t.dashboard.energyAvailable} tint="var(--metric-carbs)" />
              <MacroMiniCard title={t.common.fat} value={`${round(summary.fat)} g`} helper={t.dashboard.satietyBalance} tint="var(--metric-fat)" />
            </div>
          </div>
        </section>
      </FadeIn>

      <AnimatePresence mode="popLayout">
        <div className="grid gap-4 xl:grid-cols-2">
          {widgets
            .filter((widget) => widget.isVisible)
            .map((widget, index) => (
              <motion.div
                key={widget.widgetKey}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: index * 0.02 }}
              >
                <WidgetFrame size={widget.size}>{widgetMap[widget.widgetKey]}</WidgetFrame>
              </motion.div>
            ))}
        </div>
      </AnimatePresence>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">{t.dashboard.nutritionPriority}</h3>
              <p className="text-sm text-muted">{t.dashboard.nutritionPriorityDescription}</p>
            </div>
            <Button variant="ghost">{t.common.today}</Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
              <p className="text-sm text-muted">{t.dashboard.highestProgress}</p>
              <p className="mt-2 text-xl font-semibold tracking-tight">{[...metrics].sort((l, r) => r.current / r.target - l.current / l.target)[0]?.label}</p>
            </div>
            <div className="rounded-3xl border border-stroke bg-white/[0.05] p-4">
              <p className="text-sm text-muted">{t.dashboard.mostRemaining}</p>
              <p className="mt-2 text-xl font-semibold tracking-tight">{[...metrics].sort((l, r) => l.current / l.target - r.current / r.target)[0]?.label}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-semibold tracking-tight">{t.dashboard.usageTipTitle}</h3>
          <p className="text-sm leading-6 text-muted">{t.dashboard.usageTipDescription}</p>
        </Card>
      </div>
    </div>
  );
}
