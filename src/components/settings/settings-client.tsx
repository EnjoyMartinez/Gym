"use client";

import { useState, useTransition } from "react";
import { Info } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { LOCALE_COOKIE } from "@/lib/i18n/config";
import { useTranslations } from "@/lib/i18n/use-translations";

type SettingsClientProps = {
  profile: {
    displayName: string;
    locale: "es" | "gl";
    settings: {
      animationsEnabled: boolean;
      compactMode: boolean;
      defaultHomeTab: string;
    } | null;
    dailyGoals: {
      caloriesTarget: number;
      proteinTarget: number;
      carbsTarget: number;
      fatTarget: number;
      fiberTarget: number | null;
    }[];
    metricPreferences: {
      metricKey: "calories" | "protein" | "carbs" | "fat" | "fiber";
      isVisible: boolean;
      sortOrder: number;
    }[];
    dashboardWidgets: {
      widgetKey: string;
      isVisible: boolean;
      position: number;
      size: "sm" | "md" | "lg";
    }[];
  };
};

export function SettingsClient({ profile }: SettingsClientProps) {
  const router = useRouter();
  const { t } = useTranslations();
  const [pending, startTransition] = useTransition();
  const goal = profile.dailyGoals[0];
  const [form, setForm] = useState({
    displayName: profile.displayName,
    locale: profile.locale,
    animationsEnabled: profile.settings?.animationsEnabled ?? true,
    compactMode: profile.settings?.compactMode ?? false,
    defaultHomeTab: profile.settings?.defaultHomeTab ?? "dashboard",
    caloriesTarget: goal?.caloriesTarget ?? 2200,
    proteinTarget: goal?.proteinTarget ?? 160,
    carbsTarget: goal?.carbsTarget ?? 220,
    fatTarget: goal?.fatTarget ?? 70,
    fiberTarget: goal?.fiberTarget ?? 30,
    metricPreferences: profile.metricPreferences,
    dashboardWidgets: profile.dashboardWidgets
  });
  const widgetLabels: Record<string, string> = {
    "calories-progress": t.common.calories,
    "protein-progress": t.common.protein,
    "carbs-progress": t.common.carbs,
    "fat-progress": t.common.fat,
    "meals-summary": t.dashboard.mealsSummary,
    "macros-breakdown": t.dashboard.macrosBreakdown,
    "weekly-trend": t.dashboard.weeklyTrend,
    "quick-favorites": t.dashboard.quickFavorites,
    "quick-recents": t.dashboard.quickRecents,
    "remaining-goal": t.dashboard.remaining
  };

  async function save() {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    document.cookie = `${LOCALE_COOKIE}=${form.locale}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <p className="text-sm uppercase tracking-[0.22em] text-muted">{t.settings.title}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-muted">{t.settings.visibleName}</label>
            <Input value={form.displayName} onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} />
          </div>
          <div>
            <label className="mb-2 block text-sm text-muted">{t.settings.languageSelector}</label>
            <Select value={form.locale} onChange={(event) => setForm((current) => ({ ...current, locale: event.target.value as "es" | "gl" }))}>
              <option value="es">{t.common.spanish}</option>
              <option value="gl">{t.common.galician}</option>
            </Select>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="space-y-4">
          <h3 className="text-lg font-semibold">{t.settings.dailyGoals}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["caloriesTarget", t.common.calories],
              ["proteinTarget", t.common.protein],
              ["carbsTarget", t.common.carbs],
              ["fatTarget", t.common.fat],
              ["fiberTarget", t.common.fiber]
            ].map(([key, label]) => (
              <div key={key}>
                <label className="mb-2 block text-sm text-muted">{label}</label>
                <Input
                  type="number"
                  step="0.1"
                  value={form[key as keyof typeof form] as number}
                  onChange={(event) => setForm((current) => ({ ...current, [key]: Number(event.target.value) }))}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-semibold">{t.settings.generalPreferences}</h3>
          <div className="flex items-center justify-between rounded-3xl border border-stroke bg-white/5 px-4 py-3">
            <div>
              <p className="font-medium">{t.settings.smoothAnimations}</p>
              <p className="text-sm text-muted">{t.settings.smoothAnimationsDescription}</p>
            </div>
            <Switch checked={form.animationsEnabled} onCheckedChange={(value) => setForm((current) => ({ ...current, animationsEnabled: value }))} />
          </div>
          <div className="flex items-center justify-between rounded-3xl border border-stroke bg-white/5 px-4 py-3">
            <div>
              <p className="font-medium">{t.settings.compactMode}</p>
              <p className="text-sm text-muted">{t.settings.compactModeDescription}</p>
            </div>
            <Switch checked={form.compactMode} onCheckedChange={(value) => setForm((current) => ({ ...current, compactMode: value }))} />
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="space-y-4">
          <h3 className="text-lg font-semibold">{t.settings.visibleMetrics}</h3>
          <div className="space-y-3">
            {form.metricPreferences.map((metric, index) => (
              <div key={metric.metricKey} className="flex items-center justify-between rounded-3xl border border-stroke bg-white/5 px-4 py-3">
                <div>
                  <p className="font-medium">{t.common[metric.metricKey]}</p>
                  <p className="text-sm text-muted">
                    {t.settings.metricOrder} {metric.sortOrder + 1}
                  </p>
                </div>
                <Switch
                  checked={metric.isVisible}
                  onCheckedChange={(value) =>
                    setForm((current) => {
                      const nextMetrics = [...current.metricPreferences];
                      nextMetrics[index] = { ...nextMetrics[index], isVisible: value };
                      return { ...current, metricPreferences: nextMetrics };
                    })
                  }
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-semibold">{t.settings.configureDashboard}</h3>
          <div className="space-y-3">
            {form.dashboardWidgets.map((widget, index) => (
              <div key={widget.widgetKey} className="rounded-3xl border border-stroke bg-white/5 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{widgetLabels[widget.widgetKey] ?? widget.widgetKey}</p>
                    <p className="text-sm text-muted">
                      {t.settings.widgetPosition} {widget.position + 1}
                    </p>
                  </div>
                  <Switch
                    checked={widget.isVisible}
                    onCheckedChange={(value) =>
                      setForm((current) => {
                        const nextWidgets = [...current.dashboardWidgets];
                        nextWidgets[index] = { ...nextWidgets[index], isVisible: value };
                        return { ...current, dashboardWidgets: nextWidgets };
                      })
                    }
                  />
                </div>
                <Select
                  value={widget.size}
                  onChange={(event) =>
                    setForm((current) => {
                      const nextWidgets = [...current.dashboardWidgets];
                      nextWidgets[index] = { ...nextWidgets[index], size: event.target.value as "sm" | "md" | "lg" };
                      return { ...current, dashboardWidgets: nextWidgets };
                    })
                  }
                >
                  <option value="sm">{t.dashboard.compact}</option>
                  <option value="md">{t.dashboard.medium}</option>
                  <option value="lg">{t.dashboard.wide}</option>
                </Select>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-3">
          <Info className="h-4 w-4 text-primary" />
          <h3 className="text-lg font-semibold">{t.settings.technicalInfo}</h3>
        </div>
        <p className="text-sm text-muted">{t.settings.technicalInfoDescription}</p>
      </Card>

      <div className="flex justify-end">
        <Button onClick={save} disabled={pending}>
          {t.settings.saveSettings}
        </Button>
      </div>
    </div>
  );
}
