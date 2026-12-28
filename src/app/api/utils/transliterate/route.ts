import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

// Free English (Hinglish) -> Hindi Devanagari transliteration using Google Input Tools
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`translit:${ip}`, 90, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please slow down slightly." }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const rawText = (searchParams.get("text") ?? "").trim().slice(0, 600);
  if (!rawText) {
    return NextResponse.json({ text: "", result: "" });
  }

  try {
    // Preserve newlines by transliterating line-by-line
    const lines = rawText.split("\n");
    const convertedLines = await Promise.all(
      lines.map(async (line) => {
        const trimmed = line.trim();
        if (!trimmed) return "";
        const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
          trimmed
        )}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=rohittools`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return line;
        const payload = (await res.json()) as [string, Array<[string, string[]]>?];
        if (payload?.[0] !== "SUCCESS" || !Array.isArray(payload[1])) return line;

        // Reconstruct preserving punctuation/spacing between tokens
        let out = "";
        let cursor = 0;
        for (const entry of payload[1]) {
          const sourceWord = entry?.[0] ?? "";
          const best = entry?.[1]?.[0] ?? sourceWord;
          const idx = trimmed.indexOf(sourceWord, cursor);
          if (idx > cursor) {
            out += trimmed.slice(cursor, idx);
          }
          out += best;
          if (idx >= cursor) {
            cursor = idx + sourceWord.length;
          }
        }
        if (cursor < trimmed.length) {
          out += trimmed.slice(cursor);
        }
        return out || line;
      })
    );

    return NextResponse.json({
      text: rawText,
      result: convertedLines.join("\n"),
    });
  } catch {
    return NextResponse.json(
      { error: "Hindi typing service temporarily unavailable." },
      { status: 502 }
    );
  }
}
