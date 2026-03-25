import { NextResponse } from "next/server";

import { getActiveProfileId } from "@/lib/app-config";
import { buildTargetKey } from "@/lib/data-access/target-key";
import { prisma } from "@/lib/prisma";

export async function POST(_: Request, context: { params: Promise<{ mealId: string }> }) {
  const { mealId } = await context.params;
  const profileId = await getActiveProfileId();
  const meal = await prisma.mealEntry.findFirst({ where: { id: mealId, profileId } });
  if (!meal) {
    return NextResponse.json({ message: "Meal not found" }, { status: 404 });
  }

  const targetKey = buildTargetKey("meal", mealId);

  const existing = await prisma.favorite.findUnique({
    where: {
      profileId_targetKey: {
        profileId,
        targetKey
      }
    }
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ favorite: false });
  }

  await prisma.favorite.create({
    data: {
      profileId,
      targetType: "meal_entry",
      targetKey,
      mealEntryId: mealId
    }
  });

  return NextResponse.json({ favorite: true });
}
