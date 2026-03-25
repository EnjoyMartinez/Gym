import { NextResponse } from "next/server";

import { getActiveProfileId } from "@/lib/app-config";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils/dates";

export async function POST(_: Request, context: { params: Promise<{ mealId: string }> }) {
  const { mealId } = await context.params;
  const profileId = await getActiveProfileId();
  const meal = await prisma.mealEntry.findFirst({
    where: { id: mealId, profileId },
    include: { items: true }
  });

  if (!meal) {
    return NextResponse.json({ message: "Meal not found" }, { status: 404 });
  }

  const consumedAt = new Date();

  const copy = await prisma.mealEntry.create({
    data: {
      profileId,
      consumedAt,
      entryDate: startOfDay(consumedAt),
      mealType: meal.mealType,
      customMealLabel: meal.customMealLabel,
      notes: meal.notes,
      items: {
        create: meal.items.map((item) => ({
          itemType: item.itemType,
          foodId: item.foodId,
          recipeId: item.recipeId,
          nameSnapshot: item.nameSnapshot,
          quantity: item.quantity,
          unit: item.unit,
          gramsEquivalent: item.gramsEquivalent,
          millilitersEq: item.millilitersEq,
          caloriesSnapshot: item.caloriesSnapshot,
          proteinSnapshot: item.proteinSnapshot,
          carbsSnapshot: item.carbsSnapshot,
          fatSnapshot: item.fatSnapshot,
          fiberSnapshot: item.fiberSnapshot,
          sortOrder: item.sortOrder
        }))
      }
    }
  });

  return NextResponse.json(copy, { status: 201 });
}
