import type { MealType, MetricPreference } from "@prisma/client";

import { widgetCatalog } from "@/features/dashboard/config/widget-catalog";
import { getActiveProfileId } from "@/lib/app-config";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { AppLocale } from "@/lib/i18n/config";
import { sumMacros } from "@/lib/nutrition";
import { prisma } from "@/lib/prisma";
import { endOfDay, fromDateKey, startOfDay, toDateKey } from "@/lib/utils/dates";
import type { DayMealCard, FoodOption } from "@/types/app";

function getMealTypeLabels(locale: AppLocale) {
  const dict = dictionaries[locale];
  return {
    breakfast: dict.common.breakfast,
    lunch: dict.common.lunch,
    dinner: dict.common.dinner,
    snack: dict.common.snack,
    free: dict.common.free
  } satisfies Record<MealType, string>;
}

export async function getFoodLibrary(query?: string) {
  const foods = await prisma.food.findMany({
    where: query
      ? {
          name: {
            contains: query
          }
        }
      : undefined,
    include: {
      servingOptions: {
        orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }]
      }
    },
    orderBy: [{ sourceType: "desc" }, { name: "asc" }],
    take: 100
  });

  return foods as FoodOption[];
}

export async function getRecentFoods() {
  const profileId = await getActiveProfileId();
  const entries = await prisma.recentEntry.findMany({
    where: { profileId, entryType: "food", foodId: { not: null } },
    include: {
      food: {
        include: { servingOptions: { orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }] } }
      }
    },
    orderBy: { lastUsedAt: "desc" },
    take: 8
  });

  return entries.flatMap((entry) => (entry.food ? [entry.food as FoodOption] : []));
}

export async function getRecipes() {
  const profileId = await getActiveProfileId();
  const recipes = await prisma.recipe.findMany({
    where: { profileId },
    include: {
      items: {
        include: {
          food: true
        },
        orderBy: { sortOrder: "asc" }
      },
      favorites: {
        where: { profileId, targetType: "recipe" }
      }
    },
    orderBy: { updatedAt: "desc" }
  });

  return recipes.map((recipe) => {
    const totals = sumMacros(
      recipe.items.map((item) => ({
        calories: item.food.calories * ((item.gramsEquivalent ?? item.millilitersEq ?? item.quantity) / item.food.baseAmount),
        protein: item.food.protein * ((item.gramsEquivalent ?? item.millilitersEq ?? item.quantity) / item.food.baseAmount),
        carbs: item.food.carbs * ((item.gramsEquivalent ?? item.millilitersEq ?? item.quantity) / item.food.baseAmount),
        fat: item.food.fat * ((item.gramsEquivalent ?? item.millilitersEq ?? item.quantity) / item.food.baseAmount),
        fiber: (item.food.fiber ?? 0) * ((item.gramsEquivalent ?? item.millilitersEq ?? item.quantity) / item.food.baseAmount)
      }))
    );

    return {
      id: recipe.id,
      slug: recipe.slug,
      name: recipe.name,
      description: recipe.description,
      servings: recipe.servings,
      defaultMealType: recipe.defaultMealType,
      isFavorite: recipe.favorites.length > 0,
      totals,
      perServing: {
        calories: totals.calories / recipe.servings,
        protein: totals.protein / recipe.servings,
        carbs: totals.carbs / recipe.servings,
        fat: totals.fat / recipe.servings,
        fiber: totals.fiber / recipe.servings
      },
      items: recipe.items.map((item) => ({
        id: item.id,
        foodId: item.foodId,
        foodName: item.food.name,
        quantity: item.quantity,
        unit: item.unit,
        gramsEquivalent: item.gramsEquivalent,
        millilitersEq: item.millilitersEq
      }))
    };
  });
}

export async function getSettingsBundle() {
  const profileId = await getActiveProfileId();
  return prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      settings: true,
      dailyGoals: { orderBy: { effectiveDate: "desc" }, take: 1 },
      metricPreferences: { orderBy: { sortOrder: "asc" } },
      dashboardWidgets: { orderBy: { position: "asc" } }
    }
  });
}

function mergeWidgetConfig(
  locale: AppLocale,
  widgets: { widgetKey: string; isVisible: boolean; position: number; size: "sm" | "md" | "lg"; titleOverride: string | null }[]
) {
  const dict = dictionaries[locale];
  const localizedCatalog = {
    "calories-progress": { title: dict.common.calories, description: dict.dashboard.mainCaloriesDescription },
    "protein-progress": { title: dict.common.protein, description: dict.dashboard.dailyProtein },
    "carbs-progress": { title: dict.common.carbs, description: dict.dashboard.dailyCarbs },
    "fat-progress": { title: dict.common.fat, description: dict.dashboard.dailyFat },
    "meals-summary": { title: dict.dashboard.mealsSummary, description: dict.dashboard.mealsSummaryDescription },
    "macros-breakdown": { title: dict.dashboard.macrosBreakdown, description: dict.dashboard.macrosBreakdownDescription },
    "weekly-trend": { title: dict.dashboard.weeklyTrend, description: dict.dashboard.weeklyTrendDescription },
    "quick-favorites": { title: dict.dashboard.quickFavorites, description: dict.dashboard.quickFavoritesDescription },
    "quick-recents": { title: dict.dashboard.quickRecents, description: dict.dashboard.quickRecentsDescription },
    "remaining-goal": { title: dict.dashboard.remaining, description: dict.dashboard.remainingDescription }
  } as const;

  return widgetCatalog
    .map((catalogEntry, index) => {
      const saved = widgets.find((widget) => widget.widgetKey === catalogEntry.key);
      return {
        widgetKey: catalogEntry.key,
        title: saved?.titleOverride || localizedCatalog[catalogEntry.key].title,
        description: localizedCatalog[catalogEntry.key].description,
        size: saved?.size || catalogEntry.size,
        isVisible: saved?.isVisible ?? true,
        position: saved?.position ?? index
      };
    })
    .sort((left, right) => left.position - right.position);
}

export async function getDashboardData(locale: AppLocale = "es") {
  const profileId = await getActiveProfileId();
  const dict = dictionaries[locale];
  const mealTypeLabels = getMealTypeLabels(locale);
  const localeTag = locale === "gl" ? "gl-ES" : "es-ES";
  const today = startOfDay(new Date());
  const tomorrow = endOfDay(new Date());

  const [profile, meals, lastWeekMeals, favorites, recents] = await Promise.all([
    getSettingsBundle(),
    prisma.mealEntry.findMany({
      where: {
        profileId,
        consumedAt: {
          gte: today,
          lte: tomorrow
        }
      },
      include: { items: true },
      orderBy: { consumedAt: "asc" }
    }),
    prisma.mealEntry.findMany({
      where: {
        profileId,
        consumedAt: {
          gte: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
          lte: tomorrow
        }
      },
      include: { items: true },
      orderBy: { consumedAt: "asc" }
    }),
    prisma.favorite.findMany({
      where: { profileId },
      include: { food: true, recipe: true },
      take: 6,
      orderBy: { updatedAt: "desc" }
    }),
    prisma.recentEntry.findMany({
      where: { profileId },
      include: { food: true, recipe: true, mealEntry: true },
      take: 6,
      orderBy: { lastUsedAt: "desc" }
    })
  ]);

  const dailyTotals = sumMacros(
    meals.flatMap((meal) =>
      meal.items.map((item) => ({
        calories: item.caloriesSnapshot,
        protein: item.proteinSnapshot,
        carbs: item.carbsSnapshot,
        fat: item.fatSnapshot,
        fiber: item.fiberSnapshot ?? 0
      }))
    )
  );

  const goal = profile?.dailyGoals[0];
  const targets = {
    calories: goal?.caloriesTarget ?? 2200,
    protein: goal?.proteinTarget ?? 160,
    carbs: goal?.carbsTarget ?? 220,
    fat: goal?.fatTarget ?? 70
  };

  const metrics = [
    { key: "calories", label: dict.common.calories, current: dailyTotals.calories, target: targets.calories, color: "var(--metric-calories)" },
    { key: "protein", label: dict.common.protein, current: dailyTotals.protein, target: targets.protein, color: "var(--metric-protein)" },
    { key: "carbs", label: dict.common.carbs, current: dailyTotals.carbs, target: targets.carbs, color: "var(--metric-carbs)" },
    { key: "fat", label: dict.common.fat, current: dailyTotals.fat, target: targets.fat, color: "var(--metric-fat)" }
  ];

  const historyByDate = new Map<string, { calories: number; protein: number }>();
  for (const meal of lastWeekMeals) {
    const key = toDateKey(meal.consumedAt);
    const current = historyByDate.get(key) ?? { calories: 0, protein: 0 };
    for (const item of meal.items) {
      current.calories += item.caloriesSnapshot;
      current.protein += item.proteinSnapshot;
    }
    historyByDate.set(key, current);
  }

  const trend = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(today.getTime() - (6 - index) * 24 * 60 * 60 * 1000);
    const key = toDateKey(date);
    const current = historyByDate.get(key) ?? { calories: 0, protein: 0 };
    return {
      label: new Intl.DateTimeFormat(localeTag, { weekday: "short" }).format(date).slice(0, 1).toUpperCase(),
      calories: Math.round(current.calories),
      protein: Math.round(current.protein)
    };
  });

  const macroBreakdown = [
    { name: dict.common.protein, value: dailyTotals.protein * 4, color: "var(--metric-protein)" },
    { name: dict.common.carbs, value: dailyTotals.carbs * 4, color: "var(--metric-carbs)" },
    { name: dict.common.fat, value: dailyTotals.fat * 9, color: "var(--metric-fat)" }
  ].filter((item) => item.value > 0);

  const todaysMeals = meals.map((meal) => ({
    id: meal.id,
    mealType: meal.customMealLabel || mealTypeLabels[meal.mealType],
    consumedAt: meal.consumedAt.toISOString(),
    totalCalories: meal.items.reduce((sum, item) => sum + item.caloriesSnapshot, 0),
    totalProtein: meal.items.reduce((sum, item) => sum + item.proteinSnapshot, 0)
  }));

  const favoritesQuick = favorites.map((favorite) => ({
    id: favorite.id,
    label: favorite.food?.name || favorite.recipe?.name || dict.common.favorites,
    type: favorite.targetType,
    helper: favorite.food ? `${Math.round(favorite.food.calories)} ${dict.dashboard.kcalBase}` : favorite.recipe ? `${Math.round(favorite.recipe.servings)} ${dict.dashboard.servingsHelper}` : dict.dashboard.mealSaved
  }));

  const recentQuick = recents.map((recent) => ({
    id: recent.id,
    label: recent.food?.name || recent.recipe?.name || recent.mealEntry?.customMealLabel || dict.common.recents,
    type: recent.entryType,
    helper: new Intl.DateTimeFormat(localeTag, { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }).format(recent.lastUsedAt)
  }));

  const remaining = {
    calories: Math.max(targets.calories - dailyTotals.calories, 0),
    protein: Math.max(targets.protein - dailyTotals.protein, 0),
    carbs: Math.max(targets.carbs - dailyTotals.carbs, 0),
    fat: Math.max(targets.fat - dailyTotals.fat, 0)
  };

  return {
    dailyTotals,
    metrics,
    trend,
    goal,
    metricPreferences: profile?.metricPreferences ?? [],
    dashboardWidgets: mergeWidgetConfig(
      locale,
      (profile?.dashboardWidgets ?? []).map((widget) => ({
        widgetKey: widget.widgetKey,
        isVisible: widget.isVisible,
        position: widget.position,
        size: widget.size,
        titleOverride: widget.titleOverride
      }))
    ),
    todaysMeals,
    macroBreakdown,
    favoritesQuick,
    recentQuick,
    remaining
  };
}

export async function getHistoryData(dateKey?: string, locale: AppLocale = "es") {
  const profileId = await getActiveProfileId();
  const mealTypeLabels = getMealTypeLabels(locale);
  const date = fromDateKey(dateKey);
  const meals = await prisma.mealEntry.findMany({
    where: {
      profileId,
      consumedAt: {
        gte: startOfDay(date),
        lte: endOfDay(date)
      }
    },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      favorites: { where: { profileId, targetType: "meal_entry" } }
    },
    orderBy: { consumedAt: "asc" }
  });

  const summary = sumMacros(
    meals.flatMap((meal) =>
      meal.items.map((item) => ({
        calories: item.caloriesSnapshot,
        protein: item.proteinSnapshot,
        carbs: item.carbsSnapshot,
        fat: item.fatSnapshot,
        fiber: item.fiberSnapshot ?? 0
      }))
    )
  );

  const cards: DayMealCard[] = meals.map((meal) => ({
    id: meal.id,
    consumedAt: meal.consumedAt.toISOString(),
    mealType: meal.mealType,
    customMealLabel: meal.customMealLabel,
    notes: meal.notes,
    isFavorite: meal.favorites.length > 0,
    totals: sumMacros(
      meal.items.map((item) => ({
        calories: item.caloriesSnapshot,
        protein: item.proteinSnapshot,
        carbs: item.carbsSnapshot,
        fat: item.fatSnapshot,
        fiber: item.fiberSnapshot ?? 0
      }))
    ),
    items: meal.items.map((item) => ({
      id: item.id,
      nameSnapshot: item.nameSnapshot,
      quantity: item.quantity,
      unit: item.unit,
      caloriesSnapshot: item.caloriesSnapshot,
      proteinSnapshot: item.proteinSnapshot,
      carbsSnapshot: item.carbsSnapshot,
      fatSnapshot: item.fatSnapshot,
      fiberSnapshot: item.fiberSnapshot
    }))
  }));

  const groups = Object.entries(
    cards.reduce<Record<string, DayMealCard[]>>((acc, meal) => {
      const key = meal.customMealLabel || mealTypeLabels[meal.mealType];
      acc[key] = acc[key] ?? [];
      acc[key].push(meal);
      return acc;
    }, {})
  ).map(([group, entries]) => ({ group, entries }));

  return {
    date: toDateKey(date),
    summary,
    groups
  };
}

export function getVisibleMetricKeys(metricPreferences: MetricPreference[]) {
  return metricPreferences.filter((item) => item.isVisible).map((item) => item.metricKey);
}
