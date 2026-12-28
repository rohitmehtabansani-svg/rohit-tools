import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

const rechargeRequestSchema = z.object({
  amountInr: z.number().finite().min(10, "Minimum recharge is ₹10").max(100000),
  utrNumber: z
    .string()
    .trim()
    .transform((s) => s.replace(/[^A-Za-z0-9]/g, "").toUpperCase())
    .refine((s) => s.length >= 8 && s.length <= 30, "Enter a valid UTR / Transaction ID (8-30 chars)"),
  payerNote: z.string().trim().max(160).optional().or(z.literal("")),
});

export async function GET() {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ requests: [] });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data, error } = await supabase
    .from("wallet_recharge_requests")
    .select("id, amount_inr, credits_requested, utr_number, status, admin_notes, created_at, reviewed_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ requests: data ?? [] });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`recharge:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many recharge requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database is not connected yet. Configure .env.local first." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = rechargeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid recharge details" },
      { status: 400 }
    );
  }

  // Read live conversion & min/max limits from admin_settings (never trust client credit count!)
  const { data: cfgRow } = await supabase
    .from("admin_settings")
    .select("value")
    .eq("key", "upi_config")
    .maybeSingle();

  const cfg = (cfgRow?.value ?? {}) as {
    enabled?: boolean;
    credits_per_inr?: number;
    min_amount_inr?: number;
    max_amount_inr?: number;
  };

  if (cfg.enabled === false) {
    return NextResponse.json(
      { error: "UPI wallet recharge is temporarily paused by admin." },
      { status: 403 }
    );
  }

  const minAmt = Number(cfg.min_amount_inr ?? 10);
  const maxAmt = Number(cfg.max_amount_inr ?? 10000);
  const creditsPerInr = Math.max(1, Number(cfg.credits_per_inr ?? 1));

  if (parsed.data.amountInr < minAmt || parsed.data.amountInr > maxAmt) {
    return NextResponse.json(
      { error: `Recharge amount must be between ₹${minAmt} and ₹${maxAmt}.` },
      { status: 400 }
    );
  }

  const creditsRequested = Math.floor(parsed.data.amountInr * creditsPerInr);

  const { data: created, error } = await supabase
    .from("wallet_recharge_requests")
    .insert({
      user_id: user.id,
      amount_inr: parsed.data.amountInr,
      credits_requested: creditsRequested,
      utr_number: parsed.data.utrNumber,
      payer_note: parsed.data.payerNote || null,
      status: "pending",
    })
    .select("id, amount_inr, credits_requested, utr_number, status, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "This UTR / Transaction ID has already been submitted." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ request: created }, { status: 201 });
}
