import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { getSettingsBundle } from "@/lib/data";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  locale: z.enum(["es", "gl"]),
  displayName: z.string().min(2),
  animationsEnabled: z.boolean(),
  compactMode: z.boolean(),
  defaultHomeTab: z.string().min(1),
  caloriesTarget: z.coerce.number().int().positive(),
  proteinTarget: z.coerce.number().positive(),
  carbsTarget: z.coerce.number().positive(),
  fatTarget: z.coerce.number().positive(),
  fiberTarget: z.coerce.number().min(0).optional().nullable(),
  metricPreferences: z.array(
    z.object({
      metricKey: z.enum(["calories", "protein", "carbs", "fat", "fiber"]),
      isVisible: z.boolean(),
      sortOrder: z.coerce.number().int().min(0)
    })
  ),
  dashboardWidgets: z.array(
    z.object({
      widgetKey: z.string(),
      isVisible: z.boolean(),
      position: z.coerce.number().int().min(0),
      size: z.enum(["sm", "md", "lg"])
    })
  )
});

export async function GET() {
  const data = await getSettingsBundle();
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  const profileId = await getActiveProfileId();
  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid settings payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = {
    ...parsed.data,
    displayName: parsed.data.displayName.trim()
  };

  await prisma.profile.update({
    where: { id: profileId },
    data: {
      displayName: body.displayName,
      locale: body.locale
    }
  });

  await prisma.userSettings.upsert({
    where: { profileId },
    update: {
      animationsEnabled: body.animationsEnabled,
      compactMode: body.compactMode,
      defaultHomeTab: body.defaultHomeTab
    },
    create: {
      profileId,
      animationsEnabled: body.animationsEnabled,
      compactMode: body.compactMode,
      defaultHomeTab: body.defaultHomeTab,
      preferredStartScreen: "inicio"
    }
  });

  const currentGoal = await prisma.dailyGoal.findFirst({
    where: { profileId },
    orderBy: { effectiveDate: "desc" }
  });

  if (currentGoal) {
    await prisma.dailyGoal.update({
      where: { id: currentGoal.id },
      data: {
        caloriesTarget: body.caloriesTarget,
        proteinTarget: body.proteinTarget,
        carbsTarget: body.carbsTarget,
        fatTarget: body.fatTarget,
        fiberTarget: body.fiberTarget ?? null
      }
    });
  } else {
    await prisma.dailyGoal.create({
      data: {
        profileId,
        effectiveDate: new Date(),
        caloriesTarget: body.caloriesTarget,
        proteinTarget: body.proteinTarget,
        carbsTarget: body.carbsTarget,
        fatTarget: body.fatTarget,
        fiberTarget: body.fiberTarget ?? null
      }
    });
  }

  for (const metric of body.metricPreferences) {
    await prisma.metricPreference.upsert({
      where: {
        profileId_metricKey: {
          profileId,
          metricKey: metric.metricKey
        }
      },
      update: {
        isVisible: metric.isVisible,
        sortOrder: metric.sortOrder
      },
      create: {
        profileId,
        metricKey: metric.metricKey,
        isVisible: metric.isVisible,
        sortOrder: metric.sortOrder
      }
    });
  }

  for (const widget of body.dashboardWidgets) {
    await prisma.dashboardWidgetConfig.upsert({
      where: {
        profileId_widgetKey: {
          profileId,
          widgetKey: widget.widgetKey
        }
      },
      update: {
        isVisible: widget.isVisible,
        position: widget.position,
        size: widget.size
      },
      create: {
        profileId,
        widgetKey: widget.widgetKey,
        isVisible: widget.isVisible,
        position: widget.position,
        size: widget.size
      }
    });
  }

  return NextResponse.json({ ok: true });
}
