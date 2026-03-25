import { PrismaClient } from "@prisma/client";

import { LOCAL_PROFILE_ID } from "../src/lib/app-config";
import { commonFoods } from "./seeds/foods.common";

const prisma = new PrismaClient();
const profileId = LOCAL_PROFILE_ID;
type MeasurementType = "mass" | "volume" | "unit";
type MetricKey = "calories" | "protein" | "carbs" | "fat" | "fiber";
type WidgetSize = "sm" | "md" | "lg";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  await prisma.profile.upsert({
    where: { id: profileId },
    update: {
      displayName: "Usuario local",
      locale: "es",
      theme: "dark",
      timezone: "Europe/Madrid"
    },
    create: {
      id: profileId,
      displayName: "Usuario local",
      locale: "es",
      theme: "dark",
      timezone: "Europe/Madrid"
    }
  });

  await prisma.userSettings.upsert({
    where: { profileId },
    update: {
      defaultHomeTab: "dashboard",
      useFlexibleMealSlots: true,
      preferredStartScreen: "inicio",
      animationsEnabled: true
    },
    create: {
      profileId,
      defaultHomeTab: "dashboard",
      useFlexibleMealSlots: true,
      preferredStartScreen: "inicio",
      animationsEnabled: true
    }
  });

  await prisma.dailyGoal.upsert({
    where: {
      profileId_effectiveDate: {
        profileId,
        effectiveDate: new Date("2026-01-01T00:00:00.000Z")
      }
    },
    update: {
      caloriesTarget: 2200,
      proteinTarget: 160,
      carbsTarget: 220,
      fatTarget: 70,
      fiberTarget: 30
    },
    create: {
      profileId,
      effectiveDate: new Date("2026-01-01T00:00:00.000Z"),
      caloriesTarget: 2200,
      proteinTarget: 160,
      carbsTarget: 220,
      fatTarget: 70,
      fiberTarget: 30
    }
  });

  const widgetConfigs: Array<{ widgetKey: string; position: number; size: WidgetSize; isVisible: boolean }> = [
    { widgetKey: "daily-summary", position: 0, size: "lg", isVisible: true },
    { widgetKey: "macro-progress", position: 1, size: "md", isVisible: true },
    { widgetKey: "weekly-trend", position: 2, size: "md", isVisible: true },
    { widgetKey: "favorites", position: 3, size: "sm", isVisible: true }
  ];

  for (const widget of widgetConfigs) {
    await prisma.dashboardWidgetConfig.upsert({
      where: {
        profileId_widgetKey: {
          profileId,
          widgetKey: widget.widgetKey
        }
      },
      update: widget,
      create: {
        profileId,
        ...widget
      }
    });
  }

  const metricPreferences: Array<{ metricKey: MetricKey; sortOrder: number; isVisible: boolean }> = [
    { metricKey: "calories", sortOrder: 0, isVisible: true },
    { metricKey: "protein", sortOrder: 1, isVisible: true },
    { metricKey: "carbs", sortOrder: 2, isVisible: true },
    { metricKey: "fat", sortOrder: 3, isVisible: true },
    { metricKey: "fiber", sortOrder: 4, isVisible: false }
  ];

  for (const metric of metricPreferences) {
    await prisma.metricPreference.upsert({
      where: {
        profileId_metricKey: {
          profileId,
          metricKey: metric.metricKey
        }
      },
      update: metric,
      create: {
        profileId,
        ...metric
      }
    });
  }

  const seededFoods = [];

  for (const food of commonFoods) {
    const createdFood = await prisma.food.upsert({
      where: { slug: food.slug },
      update: {
        name: food.name,
        category: food.category,
        measurementType: food.measurementType as MeasurementType,
        baseAmount: food.baseAmount,
        baseUnit: food.baseUnit,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        fiber: food.fiber,
        isLiquid: food.isLiquid ?? false,
        sourceType: "seeded"
      },
      create: {
        slug: food.slug,
        name: food.name,
        category: food.category,
        measurementType: food.measurementType as MeasurementType,
        baseAmount: food.baseAmount,
        baseUnit: food.baseUnit,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        fiber: food.fiber,
        isLiquid: food.isLiquid ?? false,
        sourceType: "seeded"
      }
    });

    await prisma.foodServingOption.deleteMany({ where: { foodId: createdFood.id } });

    await prisma.foodServingOption.createMany({
      data: food.servingOptions.map((option) => ({
        foodId: createdFood.id,
        label: option.label,
        measurementType: option.measurementType as MeasurementType,
        amount: option.amount,
        unit: option.unit,
        gramsEquivalent: option.gramsEquivalent ?? null,
        millilitersEq: option.millilitersEq ?? null,
        isDefault: option.isDefault ?? false,
        sortOrder: option.sortOrder
      }))
    });

    seededFoods.push(createdFood);
  }

  const avena = seededFoods.find((food) => food.slug === "avena");
  const yogur = seededFoods.find((food) => food.slug === "yogur-griego-natural");
  const platano = seededFoods.find((food) => food.slug === "platano");

  if (avena && yogur && platano) {
    const recipe = await prisma.recipe.upsert({
      where: { slug: "avena-yogur-platano" },
      update: {
        name: "Bol de avena con yogur y plátano",
        servings: 1,
        defaultMealType: "breakfast"
      },
      create: {
        profileId,
        slug: "avena-yogur-platano",
        name: "Bol de avena con yogur y plátano",
        description: "Desayuno alto en proteína y fácil de repetir",
        servings: 1,
        defaultMealType: "breakfast"
      }
    });

    await prisma.recipeItem.deleteMany({ where: { recipeId: recipe.id } });

    await prisma.recipeItem.createMany({
      data: [
        { recipeId: recipe.id, foodId: avena.id, quantity: 40, unit: "g", gramsEquivalent: 40, sortOrder: 0 },
        { recipeId: recipe.id, foodId: yogur.id, quantity: 200, unit: "g", gramsEquivalent: 200, sortOrder: 1 },
        { recipeId: recipe.id, foodId: platano.id, quantity: 1, unit: "unidad", gramsEquivalent: 118, sortOrder: 2 }
      ]
    });

    await prisma.favorite.upsert({
      where: {
        profileId_targetKey: {
          profileId,
          targetKey: `recipe:${recipe.id}`
        }
      },
      update: {},
      create: {
        profileId,
        targetType: "recipe",
        targetKey: `recipe:${recipe.id}`,
        recipeId: recipe.id
      }
    });

    await prisma.recentEntry.upsert({
      where: {
        profileId_targetKey: {
          profileId,
          targetKey: `recipe:${recipe.id}`
        }
      },
      update: {
        lastUsedAt: new Date("2026-03-17T08:00:00.000Z"),
        usageCount: 3
      },
      create: {
        profileId,
        entryType: "recipe",
        targetKey: `recipe:${recipe.id}`,
        recipeId: recipe.id,
        lastUsedAt: new Date("2026-03-17T08:00:00.000Z"),
        usageCount: 3
      }
    });
  }

  for (const slug of ["huevo", "pechuga-pollo", "arroz-cocido", "aceite-oliva"]) {
    const food = seededFoods.find((item) => item.slug === slug);
    if (!food) continue;

    await prisma.favorite.upsert({
      where: {
        profileId_targetKey: {
          profileId,
          targetKey: `food:${food.id}`
        }
      },
      update: {},
      create: {
        profileId,
        targetType: "food",
        targetKey: `food:${food.id}`,
        foodId: food.id
      }
    });

    await prisma.recentEntry.upsert({
      where: {
        profileId_targetKey: {
          profileId,
          targetKey: `food:${food.id}`
        }
      },
      update: {
        lastUsedAt: new Date("2026-03-17T12:30:00.000Z"),
        usageCount: 2
      },
      create: {
        profileId,
        entryType: "food",
        targetKey: `food:${food.id}`,
        foodId: food.id,
        lastUsedAt: new Date("2026-03-17T12:30:00.000Z"),
        usageCount: 2
      }
    });
  }

  const meal = await prisma.mealEntry.upsert({
    where: { id: "sample-meal-entry" },
    update: {
      profileId,
      consumedAt: new Date("2026-03-17T13:30:00.000Z"),
      entryDate: new Date("2026-03-17T00:00:00.000Z"),
      mealType: "lunch",
      customMealLabel: null,
      notes: "Ejemplo seeded"
    },
    create: {
      id: "sample-meal-entry",
      profileId,
      consumedAt: new Date("2026-03-17T13:30:00.000Z"),
      entryDate: new Date("2026-03-17T00:00:00.000Z"),
      mealType: "lunch",
      notes: "Ejemplo seeded"
    }
  });

  await prisma.mealEntryItem.deleteMany({ where: { mealEntryId: meal.id } });

  const rice = seededFoods.find((food) => food.slug === "arroz-cocido");
  const chicken = seededFoods.find((food) => food.slug === "pechuga-pollo");
  const oliveOil = seededFoods.find((food) => food.slug === "aceite-oliva");

  const mealItemPayload = [
    rice && {
      mealEntryId: meal.id,
      itemType: "food" as const,
      foodId: rice.id,
      nameSnapshot: rice.name,
      quantity: 180,
      unit: "g",
      gramsEquivalent: 180,
      caloriesSnapshot: (rice.calories * 180) / rice.baseAmount,
      proteinSnapshot: (rice.protein * 180) / rice.baseAmount,
      carbsSnapshot: (rice.carbs * 180) / rice.baseAmount,
      fatSnapshot: (rice.fat * 180) / rice.baseAmount,
      fiberSnapshot: rice.fiber ? (rice.fiber * 180) / rice.baseAmount : null,
      sortOrder: 0
    },
    chicken && {
      mealEntryId: meal.id,
      itemType: "food" as const,
      foodId: chicken.id,
      nameSnapshot: chicken.name,
      quantity: 160,
      unit: "g",
      gramsEquivalent: 160,
      caloriesSnapshot: (chicken.calories * 160) / chicken.baseAmount,
      proteinSnapshot: (chicken.protein * 160) / chicken.baseAmount,
      carbsSnapshot: (chicken.carbs * 160) / chicken.baseAmount,
      fatSnapshot: (chicken.fat * 160) / chicken.baseAmount,
      fiberSnapshot: chicken.fiber ? (chicken.fiber * 160) / chicken.baseAmount : null,
      sortOrder: 1
    },
    oliveOil && {
      mealEntryId: meal.id,
      itemType: "food" as const,
      foodId: oliveOil.id,
      nameSnapshot: oliveOil.name,
      quantity: 10,
      unit: "ml",
      millilitersEq: 10,
      caloriesSnapshot: (oliveOil.calories * 10) / oliveOil.baseAmount,
      proteinSnapshot: (oliveOil.protein * 10) / oliveOil.baseAmount,
      carbsSnapshot: (oliveOil.carbs * 10) / oliveOil.baseAmount,
      fatSnapshot: (oliveOil.fat * 10) / oliveOil.baseAmount,
      fiberSnapshot: oliveOil.fiber ? (oliveOil.fiber * 10) / oliveOil.baseAmount : null,
      sortOrder: 2
    }
  ].filter((value): value is NonNullable<typeof value> => Boolean(value));

  if (mealItemPayload.length > 0) {
    await prisma.mealEntryItem.createMany({
      data: mealItemPayload
    });
  }

  await prisma.recentEntry.upsert({
    where: {
      profileId_targetKey: {
        profileId,
        targetKey: `meal:${meal.id}`
      }
    },
    update: {
      lastUsedAt: new Date("2026-03-17T13:30:00.000Z"),
      usageCount: 1
    },
    create: {
      profileId,
      entryType: "meal_entry",
      targetKey: `meal:${meal.id}`,
      mealEntryId: meal.id,
      lastUsedAt: new Date("2026-03-17T13:30:00.000Z"),
      usageCount: 1
    }
  });

  const customFoodSlug = slugify("Tortitas proteicas caseras");

  await prisma.food.upsert({
    where: { slug: customFoodSlug },
    update: {
      name: "Tortitas proteicas caseras",
      createdByProfileId: profileId,
      sourceType: "custom",
      measurementType: "unit",
      baseAmount: 1,
      baseUnit: "unidad",
      calories: 110,
      protein: 10,
      carbs: 8,
      fat: 4
    },
    create: {
      slug: customFoodSlug,
      name: "Tortitas proteicas caseras",
      createdByProfileId: profileId,
      sourceType: "custom",
      measurementType: "unit",
      baseAmount: 1,
      baseUnit: "unidad",
      calories: 110,
      protein: 10,
      carbs: 8,
      fat: 4
    }
  });

  console.log(`Seed completado con ${seededFoods.length} alimentos base.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
