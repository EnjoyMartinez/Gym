import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { prisma } from "@/lib/prisma";

const recipeSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  servings: z.coerce.number().positive(),
  defaultMealType: z.enum(["breakfast", "lunch", "dinner", "snack", "free"]).optional().nullable(),
  items: z
    .array(
      z.object({
        foodId: z.string(),
        quantity: z.coerce.number().positive(),
        unit: z.string().min(1),
        gramsEquivalent: z.coerce.number().positive().optional().nullable(),
        millilitersEq: z.coerce.number().positive().optional().nullable()
      })
    )
    .min(1)
});

export async function PATCH(request: Request, context: { params: Promise<{ recipeId: string }> }) {
  const { recipeId } = await context.params;
  const profileId = await getActiveProfileId();
  const recipe = await prisma.recipe.findFirst({ where: { id: recipeId, profileId } });
  if (!recipe) {
    return NextResponse.json({ message: "Recipe not found" }, { status: 404 });
  }

  const parsed = recipeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid recipe payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = {
    ...parsed.data,
    name: parsed.data.name.trim(),
    description: parsed.data.description?.trim() || null
  };

  await prisma.recipe.update({
    where: { id: recipeId },
    data: {
      name: body.name,
      description: body.description ?? null,
      servings: body.servings,
      defaultMealType: body.defaultMealType ?? null
    }
  });

  await prisma.recipeItem.deleteMany({ where: { recipeId } });
  await prisma.recipeItem.createMany({
    data: body.items.map((item, index) => ({
      recipeId,
      foodId: item.foodId,
      quantity: item.quantity,
      unit: item.unit,
      gramsEquivalent: item.gramsEquivalent ?? null,
      millilitersEq: item.millilitersEq ?? null,
      sortOrder: index
    }))
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, context: { params: Promise<{ recipeId: string }> }) {
  const { recipeId } = await context.params;
  const profileId = await getActiveProfileId();
  const recipe = await prisma.recipe.findFirst({ where: { id: recipeId, profileId } });
  if (!recipe) {
    return NextResponse.json({ message: "Recipe not found" }, { status: 404 });
  }
  await prisma.favorite.deleteMany({ where: { profileId, recipeId } });
  await prisma.recentEntry.deleteMany({ where: { profileId, recipeId } });
  await prisma.recipe.delete({ where: { id: recipeId } });
  return NextResponse.json({ ok: true });
}
