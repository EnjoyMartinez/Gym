import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { buildTargetKey } from "@/lib/data-access/target-key";
import { getHistoryData } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils/dates";

const itemSchema = z.object({
  itemType: z.enum(["food", "recipe", "quick_add"]).default("food"),
  foodId: z.string().optional().nullable(),
  recipeId: z.string().optional().nullable(),
  nameSnapshot: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unit: z.string().min(1),
  gramsEquivalent: z.coerce.number().positive().optional().nullable(),
  millilitersEq: z.coerce.number().positive().optional().nullable(),
  caloriesSnapshot: z.coerce.number().min(0),
  proteinSnapshot: z.coerce.number().min(0),
  carbsSnapshot: z.coerce.number().min(0),
  fatSnapshot: z.coerce.number().min(0),
  fiberSnapshot: z.coerce.number().min(0).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0)
});

const createMealSchema = z.object({
  consumedAt: z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Invalid consumedAt"),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack", "free"]),
  customMealLabel: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  items: z.array(itemSchema).min(1)
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? undefined;
  const data = await getHistoryData(date);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const profileId = await getActiveProfileId();
  const parsed = createMealSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid meal payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = {
    ...parsed.data,
    customMealLabel: parsed.data.customMealLabel?.trim() || null,
    notes: parsed.data.notes?.trim() || null
  };
  const consumedAt = new Date(body.consumedAt);
  const entryDate = startOfDay(consumedAt);

  const meal = await prisma.mealEntry.create({
    data: {
      profileId,
      consumedAt,
      entryDate,
      mealType: body.mealType,
      customMealLabel: body.mealType === "free" ? body.customMealLabel : null,
      notes: body.notes,
      items: {
        create: body.items.map((item) => ({
          itemType: item.itemType,
          foodId: item.foodId ?? null,
          recipeId: item.recipeId ?? null,
          nameSnapshot: item.nameSnapshot,
          quantity: item.quantity,
          unit: item.unit,
          gramsEquivalent: item.gramsEquivalent ?? null,
          millilitersEq: item.millilitersEq ?? null,
          caloriesSnapshot: item.caloriesSnapshot,
          proteinSnapshot: item.proteinSnapshot,
          carbsSnapshot: item.carbsSnapshot,
          fatSnapshot: item.fatSnapshot,
          fiberSnapshot: item.fiberSnapshot ?? null,
          sortOrder: item.sortOrder
        }))
      }
    },
    include: { items: true }
  });

  for (const item of body.items) {
    if (item.foodId) {
      await prisma.recentEntry.upsert({
        where: {
          profileId_targetKey: {
            profileId,
            targetKey: buildTargetKey("food", item.foodId)
          }
        },
        update: {
          lastUsedAt: consumedAt,
          usageCount: { increment: 1 }
        },
        create: {
          profileId,
          entryType: "food",
          targetKey: buildTargetKey("food", item.foodId),
          foodId: item.foodId,
          lastUsedAt: consumedAt
        }
      });
    }

    if (item.recipeId) {
      await prisma.recentEntry.upsert({
        where: {
          profileId_targetKey: {
            profileId,
            targetKey: buildTargetKey("recipe", item.recipeId)
          }
        },
        update: {
          lastUsedAt: consumedAt,
          usageCount: { increment: 1 }
        },
        create: {
          profileId,
          entryType: "recipe",
          targetKey: buildTargetKey("recipe", item.recipeId),
          recipeId: item.recipeId,
          lastUsedAt: consumedAt
        }
      });
    }
  }

  await prisma.recentEntry.upsert({
    where: {
      profileId_targetKey: {
        profileId,
        targetKey: buildTargetKey("meal", meal.id)
      }
    },
    update: {
      lastUsedAt: consumedAt,
      usageCount: { increment: 1 }
    },
    create: {
      profileId,
      entryType: "meal_entry",
      targetKey: buildTargetKey("meal", meal.id),
      mealEntryId: meal.id,
      lastUsedAt: consumedAt
    }
  });

  return NextResponse.json(meal, { status: 201 });
}
