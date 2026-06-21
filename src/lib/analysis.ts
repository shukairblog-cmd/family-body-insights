import type { InBodyReport, AnalysisResult, Goal } from "@/types";

export function generateAnalysis(
  current: InBodyReport,
  previous: InBodyReport | null,
  goal: Goal | null
): AnalysisResult {
  const weightChange = previous && current.weight && previous.weight
    ? current.weight - previous.weight : null;
  const fatChange = previous && current.percent_body_fat && previous.percent_body_fat
    ? current.percent_body_fat - previous.percent_body_fat : null;
  const muscleChange = previous && current.skeletal_muscle_mass && previous.skeletal_muscle_mass
    ? current.skeletal_muscle_mass - previous.skeletal_muscle_mass : null;

  // Weight analysis
  let weight_en = "No previous data for weight comparison.";
  let weight_ar = "لا توجد بيانات سابقة لمقارنة الوزن.";
  if (weightChange !== null) {
    if (Math.abs(weightChange) < 0.5) {
      weight_en = "Weight is stable.";
      weight_ar = "الوزن مستقر.";
    } else if (weightChange < 0) {
      weight_en = `Weight decreased by ${Math.abs(weightChange).toFixed(1)} kg — good progress.`;
      weight_ar = `انخفض الوزن بمقدار ${Math.abs(weightChange).toFixed(1)} كجم — تقدم جيد.`;
    } else {
      weight_en = `Weight increased by ${weightChange.toFixed(1)} kg — monitor your diet.`;
      weight_ar = `ارتفع الوزن بمقدار ${weightChange.toFixed(1)} كجم — راقب نظامك الغذائي.`;
    }
  }

  // Fat analysis
  let fat_en = "No previous body fat data.";
  let fat_ar = "لا توجد بيانات سابقة لنسبة الدهون.";
  if (fatChange !== null) {
    if (Math.abs(fatChange) < 0.5) {
      fat_en = "Body fat percentage is stable.";
      fat_ar = "نسبة الدهون مستقرة.";
    } else if (fatChange < 0) {
      fat_en = `Excellent improvement — body fat reduced by ${Math.abs(fatChange).toFixed(1)}%.`;
      fat_ar = `تحسن ممتاز — انخفضت نسبة الدهون بمقدار ${Math.abs(fatChange).toFixed(1)}٪.`;
    } else {
      fat_en = `Body fat increased by ${fatChange.toFixed(1)}% — attention needed.`;
      fat_ar = `ارتفعت نسبة الدهون بمقدار ${fatChange.toFixed(1)}٪ — يحتاج انتباهاً.`;
    }
  }

  // Muscle analysis
  let muscle_en = "No previous muscle data.";
  let muscle_ar = "لا توجد بيانات عضلية سابقة.";
  if (muscleChange !== null) {
    if (Math.abs(muscleChange) < 0.3) {
      muscle_en = "Muscle mass is well maintained.";
      muscle_ar = "الكتلة العضلية محافظة عليها بشكل جيد.";
    } else if (muscleChange > 0) {
      muscle_en = `Muscle mass increased by ${muscleChange.toFixed(1)} kg — excellent result.`;
      muscle_ar = `زادت الكتلة العضلية بمقدار ${muscleChange.toFixed(1)} كجم — نتيجة ممتازة.`;
    } else {
      muscle_en = `Muscle mass decreased by ${Math.abs(muscleChange).toFixed(1)} kg — increase protein intake.`;
      muscle_ar = `انخفضت الكتلة العضلية بمقدار ${Math.abs(muscleChange).toFixed(1)} كجم — زد استهلاك البروتين.`;
    }
  }

  // BMI analysis
  const bmi = current.bmi;
  let bmi_en = "BMI data not available.";
  let bmi_ar = "بيانات مؤشر كتلة الجسم غير متوفرة.";
  if (bmi !== null) {
    if (bmi < 18.5) {
      bmi_en = `BMI is ${bmi.toFixed(1)} — underweight. Consider a nutritionist.`;
      bmi_ar = `مؤشر كتلة الجسم ${bmi.toFixed(1)} — نقص في الوزن. فكر في استشارة أخصائي تغذية.`;
    } else if (bmi < 25) {
      bmi_en = `BMI is ${bmi.toFixed(1)} — healthy range. Keep it up!`;
      bmi_ar = `مؤشر كتلة الجسم ${bmi.toFixed(1)} — نطاق صحي. استمر هكذا!`;
    } else if (bmi < 30) {
      bmi_en = `BMI is ${bmi.toFixed(1)} — overweight. Focus on cardio and diet.`;
      bmi_ar = `مؤشر كتلة الجسم ${bmi.toFixed(1)} — زيادة وزن. ركز على الكارديو والنظام الغذائي.`;
    } else {
      bmi_en = `BMI is ${bmi.toFixed(1)} — obese. Consult your doctor.`;
      bmi_ar = `مؤشر كتلة الجسم ${bmi.toFixed(1)} — سمنة. استشر طبيبك.`;
    }
  }

  // Visceral fat
  const visceral = current.visceral_fat_level;
  let visceral_en = "Visceral fat data not available.";
  let visceral_ar = "بيانات الدهون الحشوية غير متوفرة.";
  if (visceral !== null) {
    if (visceral < 10) {
      visceral_en = `Visceral fat level ${visceral} — within normal range.`;
      visceral_ar = `مستوى الدهون الحشوية ${visceral} — ضمن النطاق الطبيعي.`;
    } else if (visceral < 15) {
      visceral_en = `Visceral fat level ${visceral} — elevated. Reduce refined carbs.`;
      visceral_ar = `مستوى الدهون الحشوية ${visceral} — مرتفع. قلل الكربوهيدرات المكررة.`;
    } else {
      visceral_en = `Visceral fat level ${visceral} — high risk zone. Consult a doctor.`;
      visceral_ar = `مستوى الدهون الحشوية ${visceral} — منطقة خطر عالية. استشر طبيبك.`;
    }
  }

  // Goal progress
  let goal_en: string | null = null;
  let goal_ar: string | null = null;
  if (goal) {
    const parts_en: string[] = [];
    const parts_ar: string[] = [];
    if (goal.target_weight && current.weight) {
      const diff = current.weight - goal.target_weight;
      if (diff <= 0) {
        parts_en.push("Weight goal achieved!");
        parts_ar.push("تحقق هدف الوزن!");
      } else {
        parts_en.push(`${diff.toFixed(1)} kg remaining to reach weight goal.`);
        parts_ar.push(`${diff.toFixed(1)} كجم متبقية للوصول لهدف الوزن.`);
      }
    }
    if (goal.target_pbf && current.percent_body_fat) {
      const diff = current.percent_body_fat - goal.target_pbf;
      if (diff <= 0) {
        parts_en.push("Body fat goal achieved!");
        parts_ar.push("تحقق هدف نسبة الدهون!");
      } else {
        parts_en.push(`${diff.toFixed(1)}% remaining in body fat reduction.`);
        parts_ar.push(`${diff.toFixed(1)}٪ متبقية في تقليل الدهون.`);
      }
    }
    goal_en = parts_en.join(" ") || null;
    goal_ar = parts_ar.join(" ") || null;
  }

  // Overall score
  let score: AnalysisResult["score"] = "fair";
  let overall_en = "Your health metrics are being tracked.";
  let overall_ar = "يتم تتبع مؤشراتك الصحية.";

  const positives = [fatChange !== null && fatChange < 0, muscleChange !== null && muscleChange > 0, bmi !== null && bmi < 25].filter(Boolean).length;
  if (positives === 3) {
    score = "excellent";
    overall_en = "Excellent progress! All key metrics are improving.";
    overall_ar = "تقدم ممتاز! جميع المؤشرات الرئيسية في تحسن.";
  } else if (positives === 2) {
    score = "good";
    overall_en = "Good progress! Most metrics are on track.";
    overall_ar = "تقدم جيد! معظم المؤشرات في المسار الصحيح.";
  } else if (positives === 1) {
    score = "fair";
    overall_en = "Fair progress. There is room for improvement.";
    overall_ar = "تقدم متوسط. هناك مجال للتحسين.";
  } else {
    score = "poor";
    overall_en = "Metrics need attention. Consider reviewing your fitness plan.";
    overall_ar = "المؤشرات تحتاج انتباهاً. فكر في مراجعة خطتك الرياضية.";
  }

  if (!previous) {
    score = "good";
    overall_en = "First report recorded. Keep tracking to see your progress.";
    overall_ar = "تم تسجيل أول تقرير. استمر في التتبع لرؤية تقدمك.";
  }

  return {
    overall_ar, overall_en,
    weight_ar, weight_en,
    fat_ar, fat_en,
    muscle_ar, muscle_en,
    bmi_ar, bmi_en,
    visceral_ar, visceral_en,
    goal_ar, goal_en,
    score,
  };
}
