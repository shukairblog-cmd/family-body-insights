"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { InBodyReport, InBodyReportInsert } from "@/types";
import { generateAlerts } from "@/lib/alerts";
import type { FamilyMember } from "@/types";

export function useReports(memberId: string | null) {
  const [reports, setReports] = useState<InBodyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchReports = useCallback(async () => {
    if (!memberId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from("inbody_reports")
        .select("*")
        .eq("member_id", memberId)
        .order("test_date", { ascending: false });
      if (err) throw err;
      setReports(data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [memberId]);

  const addReport = async (report: InBodyReportInsert, member: FamilyMember) => {
    const { data, error: err } = await supabase
      .from("inbody_reports")
      .insert(report)
      .select()
      .single();
    if (err) throw err;

    // Generate alerts
    const previous = reports[0] ?? null;
    const lastTestDate = reports[0]?.test_date ?? null;
    const alerts = generateAlerts(data, previous, member, lastTestDate);
    if (alerts.length) {
      await supabase.from("notifications").insert(alerts);
    }

    await fetchReports();
    return data;
  };

  const updateReport = async (id: string, updates: Partial<InBodyReport>) => {
    const { data, error: err } = await supabase
      .from("inbody_reports")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (err) throw err;
    await fetchReports();
    return data;
  };

  const deleteReport = async (id: string) => {
    const { error: err } = await supabase
      .from("inbody_reports")
      .delete()
      .eq("id", id);
    if (err) throw err;
    await fetchReports();
  };

  useEffect(() => { fetchReports(); }, [fetchReports]);

  return { reports, loading, error, addReport, updateReport, deleteReport, refetch: fetchReports };
}
