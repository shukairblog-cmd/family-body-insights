import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateAlerts } from "@/lib/alerts";
import type { InBodyReport, FamilyMember } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { reportId } = await request.json();

    const { data: report } = await supabase
      .from("inbody_reports")
      .select("*")
      .eq("id", reportId)
      .single();

    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    const { data: member } = await supabase
      .from("family_members")
      .select("*")
      .eq("id", report.member_id)
      .single();

    if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });

    const { data: previousReports } = await supabase
      .from("inbody_reports")
      .select("*")
      .eq("member_id", report.member_id)
      .lt("test_date", report.test_date)
      .order("test_date", { ascending: false })
      .limit(1);

    const previous = previousReports?.[0] ?? null;
    const alerts = generateAlerts(report as InBodyReport, previous, member as FamilyMember, previous?.test_date ?? null);

    if (alerts.length) {
      await supabase.from("notifications").insert(alerts);
    }

    return NextResponse.json({ alerts_created: alerts.length });
  } catch (error) {
    return NextResponse.json({ error: "Alert generation failed" }, { status: 500 });
  }
}
