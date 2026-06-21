import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect(`/${locale}/login`);

  // Get unread notifications count
  const { data: memberData } = await supabase
    .from("family_members")
    .select("id")
    .eq("user_id", user.id)
    .single();

  let unreadCount = 0;
  if (memberData) {
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("member_id", memberData.id)
      .eq("is_read", false);
    unreadCount = count ?? 0;
  }

  const isRtl = locale === "ar";

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className={isRtl ? "sidebar-offset-rtl" : "sidebar-offset-ltr"}>
        <Header unreadCount={unreadCount} />
        <main className="p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
