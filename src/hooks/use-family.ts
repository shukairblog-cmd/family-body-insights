"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Family, FamilyMember, FamilyStats } from "@/types";

export function useFamily() {
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [stats, setStats] = useState<FamilyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchFamily = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get member record for current user
      const { data: memberData } = await supabase
        .from("family_members")
        .select("family_id")
        .eq("user_id", user.id)
        .single();

      if (!memberData) return;

      const { data: familyData } = await supabase
        .from("families")
        .select("*")
        .eq("id", memberData.family_id)
        .single();

      setFamily(familyData);

      const { data: membersData } = await supabase
        .from("family_members")
        .select("*")
        .eq("family_id", memberData.family_id)
        .order("created_at");

      setMembers(membersData ?? []);
      await computeStats(membersData ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const computeStats = async (membersList: FamilyMember[]) => {
    if (!membersList.length) return;

    const { data: reports } = await supabase
      .from("inbody_reports")
      .select("member_id, weight, percent_body_fat, skeletal_muscle_mass, test_date")
      .in("member_id", membersList.map((m) => m.id))
      .order("test_date", { ascending: false });

    const latestByMember: Record<string, typeof reports[0]> = {};
    for (const r of reports ?? []) {
      if (!latestByMember[r.member_id]) latestByMember[r.member_id] = r;
    }

    const latestReports = Object.values(latestByMember);
    const weights = latestReports.map((r) => r.weight).filter(Boolean) as number[];
    const pbfs = latestReports.map((r) => r.percent_body_fat).filter(Boolean) as number[];
    const smms = latestReports.map((r) => r.skeletal_muscle_mass).filter(Boolean) as number[];

    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

    const { data: notifs } = await supabase
      .from("notifications")
      .select("id")
      .in("member_id", membersList.map((m) => m.id))
      .eq("is_read", false);

    setStats({
      total_members: membersList.length,
      avg_weight: avg(weights),
      avg_pbf: avg(pbfs),
      avg_smm: avg(smms),
      top_achiever: membersList[0] ?? null,
      unread_alerts: notifs?.length ?? 0,
    });
  };

  useEffect(() => { fetchFamily(); }, [fetchFamily]);

  return { family, members, stats, loading, error, refetch: fetchFamily };
}
