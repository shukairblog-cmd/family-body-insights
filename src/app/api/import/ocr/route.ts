import { NextRequest, NextResponse } from "next/server";
import { parseSmartPaste } from "@/lib/smart-paste";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Use Mistral API for OCR if API key is set
    const mistralKey = process.env.MISTRAL_API_KEY;
    if (mistralKey) {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mimeType = file.type || "image/jpeg";

      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${mistralKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "pixtral-12b-2409",
          messages: [{
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: `data:${mimeType};base64,${base64}` },
              },
              {
                type: "text",
                text: "Extract all numeric health values from this InBody report. List each metric and its value on separate lines in format 'metric: value'. Include: weight, BMI, skeletal muscle mass, body fat mass, percent body fat, visceral fat level, basal metabolic rate, total body water, protein, minerals, waist-hip ratio, InBody score.",
              },
            ],
          }],
          max_tokens: 1000,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const rawText = data.choices?.[0]?.message?.content ?? "";
        const result = parseSmartPaste(rawText);
        return NextResponse.json({ result, rawText });
      }
    }

    // Fallback: return empty result with instructions
    const result = parseSmartPaste("");
    return NextResponse.json({
      result,
      rawText: "",
      message: "OCR requires MISTRAL_API_KEY. Use Smart Paste instead.",
    });
  } catch (error) {
    return NextResponse.json({ error: "OCR processing failed" }, { status: 500 });
  }
}
