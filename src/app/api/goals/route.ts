import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    caloriesTarget: 2200,
    proteinTarget: 160,
    carbsTarget: 220,
    fatTarget: 70
  });
}
