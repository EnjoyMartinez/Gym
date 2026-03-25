import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { getRecipes } from "@/lib/data";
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

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  return NextResponse.json(await getRecipes());
}

export async function POST(request: Request) {
  const profileId = await getActiveProfileId();
  const parsed = recipeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid recipe payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = {
    ...parsed.data,
    name: parsed.data.name.trim(),
    description: parsed.data.description?.trim() || null
  };
  const recipe = await prisma.recipe.create({
    data: {
      profileId,
      slug: `${slugify(body.name)}-${Date.now()}`,
      name: body.name,
      description: body.description ?? null,
      servings: body.servings,
      defaultMealType: body.defaultMealType ?? null,
      items: {
        create: body.items.map((item, index) => ({
          foodId: item.foodId,
          quantity: item.quantity,
          unit: item.unit,
          gramsEquivalent: item.gramsEquivalent ?? null,
          millilitersEq: item.millilitersEq ?? null,
          sortOrder: index
        }))
      }
    }
  });

  return NextResponse.json(recipe, { status: 201 });
}
