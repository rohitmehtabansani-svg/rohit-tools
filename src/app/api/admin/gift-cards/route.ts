import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { giftCardGenerateSchema } from "@/lib/validation/schemas";

function generateReadableCode(): string {
  const raw = crypto.randomBytes(8).toString("hex").toUpperCase();
  return `RT-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: admin access required" }, { status: 403 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = giftCardGenerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { count, credits, monetaryValueInr, batchLabel, expiresAt } = parsed.data;
  const generatedCodes: string[] = [];
  const rowsToInsert = [];

  for (let i = 0; i < count; i++) {
    const code = generateReadableCode();
    const normalized = code.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    const codeHash = crypto.createHash("sha256").update(normalized).digest("hex");
    generatedCodes.push(code);
    rowsToInsert.push({
      code_hash: codeHash,
      code_hint: normalized.slice(-4),
      credits,
      monetary_value_inr: monetaryValueInr,
      status: "active",
      batch_label: batchLabel || null,
      expires_at: expiresAt || null,
      created_by: session.userId,
    });
  }

  const { error } = await supabase.from("gift_cards").insert(rowsToInsert);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      success: true,
      count: generatedCodes.length,
      codes: generatedCodes, // Displayed once to admin — only SHA-256 hash stored in DB
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : null;
  const status = body?.status === "disabled" || body?.status === "active" ? body.status : null;

  if (!id || !status) {
    return NextResponse.json({ error: "Valid card id and status required" }, { status: 400 });
  }

  const { error } = await supabase.from("gift_cards").update({ status }).eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
