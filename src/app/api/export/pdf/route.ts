import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateAnalysis } from "@/lib/analysis";
import type { InBodyReport, FamilyMember, Goal } from "@/types";

// Note: PDF generation happens client-side via pdf-export.ts
// This route can be used for server-side data preparation if needed
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get("memberId");
  const locale = (searchParams.get("locale") ?? "en") as "en" | "ar";

  if (!memberId) {
    return NextResponse.json({ error: "memberId required" }, { status: 400 });
  }

  const supabase = await createClient();

  const [{ data: member }, { data: reports }, { data: goals }] = await Promise.all([
    supabase.from("family_members").select("*").eq("id", memberId).single(),
    supabase.from("inbody_reports").select("*").eq("member_id", memberId).order("test_date", { ascending: false }).limit(10),
    supabase.from("goals").select("*").eq("member_id", memberId).eq("is_completed", false).limit(1),
  ]);

  if (!member || !reports?.length) {
    return NextResponse.json({ error: "No data found" }, { status: 404 });
  }

  const analysis = generateAnalysis(
    reports[0] as InBodyReport,
    reports[1] ?? null,
    (goals?.[0] ?? null) as Goal | null
  );

  return NextResponse.json({ member, reports, analysis });
}
