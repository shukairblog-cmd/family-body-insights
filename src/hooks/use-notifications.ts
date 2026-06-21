"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/types";

export function useNotifications(memberId: string | null) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchNotifications = useCallback(async () => {
    if (!memberId) { setLoading(false); return; }
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("member_id", memberId)
      .order("created_at", { ascending: false })
      .limit(50);
    setNotifications(data ?? []);
    setUnreadCount((data ?? []).filter((n) => !n.is_read).length);
    setLoading(false);
  }, [memberId]);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    await fetchNotifications();
  };

  const markAllRead = async () => {
    if (!memberId) return;
    await supabase.from("notifications").update({ is_read: true }).eq("member_id", memberId);
    await fetchNotifications();
  };

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  return { notifications, unreadCount, loading, markRead, markAllRead, refetch: fetchNotifications };
}
