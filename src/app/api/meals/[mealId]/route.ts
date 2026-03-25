import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils/dates";

const updateMealSchema = z.object({
  consumedAt: z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Invalid consumedAt"),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack", "free"]),
  customMealLabel: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  items: z
    .array(
      z.object({
        id: z.string().optional(),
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
      })
    )
    .min(1)
});

export async function PATCH(request: Request, context: { params: Promise<{ mealId: string }> }) {
  const { mealId } = await context.params;
  const profileId = await getActiveProfileId();
  const meal = await prisma.mealEntry.findFirst({ where: { id: mealId, profileId } });
  if (!meal) {
    return NextResponse.json({ message: "Meal not found" }, { status: 404 });
  }

  const parsed = updateMealSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid meal payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = {
    ...parsed.data,
    customMealLabel: parsed.data.customMealLabel?.trim() || null,
    notes: parsed.data.notes?.trim() || null
  };
  const consumedAt = new Date(body.consumedAt);

  await prisma.mealEntry.update({
    where: { id: mealId },
    data: {
      consumedAt,
      entryDate: startOfDay(consumedAt),
      mealType: body.mealType,
      customMealLabel: body.mealType === "free" ? body.customMealLabel : null,
      notes: body.notes
    }
  });

  await prisma.mealEntryItem.deleteMany({ where: { mealEntryId: mealId } });
  await prisma.mealEntryItem.createMany({
    data: body.items.map((item) => ({
      mealEntryId: mealId,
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
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, context: { params: Promise<{ mealId: string }> }) {
  const { mealId } = await context.params;
  const profileId = await getActiveProfileId();
  const meal = await prisma.mealEntry.findFirst({ where: { id: mealId, profileId } });
  if (!meal) {
    return NextResponse.json({ message: "Meal not found" }, { status: 404 });
  }
  await prisma.favorite.deleteMany({ where: { profileId, mealEntryId: mealId } });
  await prisma.recentEntry.deleteMany({ where: { profileId, mealEntryId: mealId } });
  await prisma.mealEntry.delete({ where: { id: mealId } });
  return NextResponse.json({ ok: true });
}
