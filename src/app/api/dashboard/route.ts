import { NextResponse } from "next/server";
import { z } from "zod";

import { getActiveProfileId } from "@/lib/app-config";
import { getDashboardData } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { prisma } from "@/lib/prisma";

const dashboardSchema = z.object({
  widgets: z.array(
    z.object({
      widgetKey: z.string(),
      isVisible: z.boolean(),
      position: z.coerce.number().int().min(0),
      size: z.enum(["sm", "md", "lg"])
    })
  )
});

export async function GET() {
  const { locale } = await getDictionary();
  return NextResponse.json(await getDashboardData(locale));
}

export async function PATCH(request: Request) {
  const profileId = await getActiveProfileId();
  const parsed = dashboardSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid dashboard payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const body = parsed.data;

  for (const widget of body.widgets) {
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
