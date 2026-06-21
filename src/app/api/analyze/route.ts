import { NextRequest, NextResponse } from "next/server";
import { generateAnalysis } from "@/lib/analysis";
import type { InBodyReport, Goal } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const { current, previous, goal } = await request.json() as {
      current: InBodyReport;
      previous: InBodyReport | null;
      goal: Goal | null;
    };

    const analysis = generateAnalysis(current, previous, goal);
    return NextResponse.json(analysis);
  } catch (error) {
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
