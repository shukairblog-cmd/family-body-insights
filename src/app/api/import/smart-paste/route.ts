import { NextRequest, NextResponse } from "next/server";
import { parseSmartPaste } from "@/lib/smart-paste";

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }
    const result = parseSmartPaste(text);
    return NextResponse.json({ result, rawText: text });
  } catch (error) {
    return NextResponse.json({ error: "Parse failed" }, { status: 500 });
  }
}
