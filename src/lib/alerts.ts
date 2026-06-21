import type { InBodyReport, FamilyMember } from "@/types";
import type { Database } from "@/types/database";

type NotificationInsert = Database["public"]["Tables"]["notifications"]["Insert"];

export function generateAlerts(
  current: InBodyReport,
  previous: InBodyReport | null,
  member: FamilyMember,
  lastTestDate: string | null
): NotificationInsert[] {
  const alerts: NotificationInsert[] = [];

  // Fat increase > 2%
  if (previous?.percent_body_fat && current.percent_body_fat) {
    const diff = current.percent_body_fat - previous.percent_body_fat;
    if (diff > 2) {
      alerts.push({
        member_id: member.id,
        type: "fat_increase",
        title_ar: "تحذير: ارتفاع في الدهون",
        title_en: "Warning: Fat Increase",
        message_ar: `ارتفعت نسبة الدهون بأكثر من 2٪ (${diff.toFixed(1)}٪). يُنصح بمراجعة النظام الغذائي.`,
        message_en: `Body fat increased by more than 2% (${diff.toFixed(1)}%). Review your diet plan.`,
      });
    }
  }

  // Muscle decrease > 1 kg
  if (previous?.skeletal_muscle_mass && current.skeletal_muscle_mass) {
    const diff = current.skeletal_muscle_mass - previous.skeletal_muscle_mass;
    if (diff < -1) {
      alerts.push({
        member_id: member.id,
        type: "muscle_decrease",
        title_ar: "تحذير: انخفاض في العضلات",
        title_en: "Warning: Muscle Loss",
        message_ar: `انخفضت الكتلة العضلية بأكثر من 1 كجم (${Math.abs(diff).toFixed(1)} كجم). زد استهلاك البروتين والتمارين.`,
        message_en: `Muscle mass decreased by more than 1 kg (${Math.abs(diff).toFixed(1)} kg). Increase protein and exercise.`,
      });
    }
  }

  // Visceral fat >= 10
  if (current.visceral_fat_level !== null && current.visceral_fat_level >= 10) {
    alerts.push({
      member_id: member.id,
      type: "visceral_risk",
      title_ar: "تحذير: الدهون الحشوية",
      title_en: "Warning: Visceral Fat",
      message_ar: `الدهون الحشوية دخلت منطقة الخطر (المستوى: ${current.visceral_fat_level}). استشر طبيبك.`,
      message_en: `Visceral fat entered the risk zone (Level: ${current.visceral_fat_level}). Consult your doctor.`,
    });
  }

  // Overdue test > 90 days (checked separately, not from reports)
  if (lastTestDate) {
    const daysSince = Math.floor((Date.now() - new Date(lastTestDate).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince >= 90) {
      alerts.push({
        member_id: member.id,
        type: "overdue_test",
        title_ar: "تذكير: حان وقت الفحص",
        title_en: "Reminder: Test Overdue",
        message_ar: `حان وقت إجراء فحص InBody جديد (آخر فحص منذ ${daysSince} يوماً).`,
        message_en: `It is time for a new InBody test (last test was ${daysSince} days ago).`,
      });
    }
  }

  return alerts;
}

export function generateGoalAchievedAlert(
  member: FamilyMember,
  goalType: "weight" | "pbf" | "smm"
): NotificationInsert {
  const labels = {
    weight: { ar: "الوزن", en: "Weight" },
    pbf: { ar: "نسبة الدهون", en: "Body Fat" },
    smm: { ar: "الكتلة العضلية", en: "Muscle Mass" },
  };
  return {
    member_id: member.id,
    type: "goal_achieved",
    title_ar: "مبروك! تحقق الهدف 🎉",
    title_en: "Congratulations! Goal Achieved 🎉",
    message_ar: `مبروك! تم تحقيق هدف ${labels[goalType].ar}.`,
    message_en: `Congratulations! ${labels[goalType].en} goal achieved.`,
  };
}
