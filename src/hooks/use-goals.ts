"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Goal, GoalInsert } from "@/types";

export function useGoals(memberId: string | null) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchGoals = useCallback(async () => {
    if (!memberId) { setLoading(false); return; }
    const { data } = await supabase
      .from("goals")
      .select("*")
      .eq("member_id", memberId)
      .order("created_at", { ascending: false });
    setGoals(data ?? []);
    setLoading(false);
  }, [memberId]);

  const addGoal = async (goal: GoalInsert) => {
    const { data, error } = await supabase.from("goals").insert(goal).select().single();
    if (error) throw error;
    await fetchGoals();
    return data;
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    const { data, error } = await supabase.from("goals").update(updates).eq("id", id).select().single();
    if (error) throw error;
    await fetchGoals();
    return data;
  };

  const deleteGoal = async (id: string) => {
    const { error } = await supabase.from("goals").delete().eq("id", id);
    if (error) throw error;
    await fetchGoals();
  };

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  return { goals, loading, addGoal, updateGoal, deleteGoal, refetch: fetchGoals };
}
