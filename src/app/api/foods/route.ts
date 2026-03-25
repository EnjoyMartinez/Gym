import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { getFoodLibrary } from "@/lib/data";
import { prisma } from "@/lib/prisma";

const createFoodSchema = z.object({
  name: z.string().min(2),
  category: z.string().optional().nullable(),
  measurementType: z.enum(["mass", "volume", "unit"]),
  baseAmount: z.coerce.number().positive(),
  baseUnit: z.string().min(1),
  calories: z.coerce.number().min(0),
  protein: z.coerce.number().min(0),
  carbs: z.coerce.number().min(0),
  fat: z.coerce.number().min(0),
  fiber: z.coerce.number().min(0).optional().nullable()
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? undefined;
  const foods = await getFoodLibrary(query);

  return NextResponse.json(foods);
}

export async function POST(request: Request) {
  const profileId = await getActiveProfileId();
  const parsed = createFoodSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid food payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = {
    ...parsed.data,
    name: parsed.data.name.trim(),
    category: parsed.data.category?.trim() || null,
    baseUnit: parsed.data.baseUnit.trim()
  };
  const baseLabel = `${body.baseAmount} ${body.baseUnit}`;

  const food = await prisma.food.create({
    data: {
      slug: `${slugify(body.name)}-${Date.now()}`,
      name: body.name,
      category: body.category ?? null,
      measurementType: body.measurementType,
      baseAmount: body.baseAmount,
      baseUnit: body.baseUnit,
      calories: body.calories,
      protein: body.protein,
      carbs: body.carbs,
      fat: body.fat,
      fiber: body.fiber ?? null,
      sourceType: "custom",
      createdByProfileId: profileId,
      isLiquid: body.measurementType === "volume",
      servingOptions: {
        create: {
          label: baseLabel,
          measurementType: body.measurementType,
          amount: body.baseAmount,
          unit: body.baseUnit,
          gramsEquivalent: body.measurementType === "mass" ? body.baseAmount : null,
          millilitersEq: body.measurementType === "volume" ? body.baseAmount : null,
          isDefault: true
        }
      }
    },
    include: { servingOptions: true }
  });

  return NextResponse.json(food, { status: 201 });
}
