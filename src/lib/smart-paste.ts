import type { SmartPasteResult } from "@/types";

interface PatternMap {
  key: keyof Omit<SmartPasteResult, "confidence_score" | "unmatched_lines">;
  patterns: RegExp[];
}

const PATTERNS: PatternMap[] = [
  {
    key: "weight",
    patterns: [
      /(?:الوزن|وزن)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /weight[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /^([0-9]{2,3}(?:\.[0-9]+)?)\s*kg/im,
    ],
  },
  {
    key: "skeletal_muscle_mass",
    patterns: [
      /(?:العضلات|الكتلة العضلية|كتلة العضلات|smm)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /skeletal muscle(?:\s+mass)?[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /muscle mass[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "percent_body_fat",
    patterns: [
      /(?:نسبة الدهون|الدهون)[:\s]*([0-9]+(?:\.[0-9]+)?)[\s%٪]/i,
      /(?:pbf|body fat(?:\s+percentage)?|%\s*body fat)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /([0-9]+(?:\.[0-9]+)?)\s*%\s*(?:fat|دهون)/i,
    ],
  },
  {
    key: "body_fat_mass",
    patterns: [
      /(?:كتلة الدهون|دهون الجسم)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /body fat mass[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "bmi",
    patterns: [
      /(?:bmi|مؤشر كتلة الجسم)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /body mass index[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "visceral_fat_level",
    patterns: [
      /(?:الدهون الحشوية|حشوية)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /visceral fat(?:\s+level)?[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "basal_metabolic_rate",
    patterns: [
      /(?:معدل الأيض|الأيض الأساسي|bmr)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /basal metabolic rate[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "inbody_score",
    patterns: [
      /(?:درجة|نقاط|inbody score)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /(?:score)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "total_body_water",
    patterns: [
      /(?:الماء|ماء الجسم)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /total body water[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /tbw[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "protein",
    patterns: [
      /(?:البروتين|بروتين)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /protein[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "minerals",
    patterns: [
      /(?:المعادن|معادن)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /minerals?[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
  {
    key: "waist_hip_ratio",
    patterns: [
      /(?:نسبة الخصر|الخصر للورك|whr)[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
      /waist.?hip ratio[:\s]*([0-9]+(?:\.[0-9]+)?)/i,
    ],
  },
];

export function parseSmartPaste(text: string): SmartPasteResult {
  const result: SmartPasteResult = {
    confidence_score: 0,
    unmatched_lines: [],
  };

  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
  let matchedCount = 0;
  const matchedLines = new Set<number>();

  for (const patternMap of PATTERNS) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const pattern of patternMap.patterns) {
        const match = line.match(pattern);
        if (match && match[1]) {
          const value = parseFloat(match[1]);
          if (!isNaN(value)) {
            (result[patternMap.key] as number) = value;
            matchedLines.add(i);
            matchedCount++;
            break;
          }
        }
      }
    }
  }

  result.unmatched_lines = lines.filter((_, i) => !matchedLines.has(i));
  const totalFields = PATTERNS.length;
  result.confidence_score = Math.round((matchedCount / totalFields) * 100);

  return result;
}
