import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const adjustSchema = z.object({
  targetUserId: z.uuid(),
  amountCredits: z.number().int().refine((v) => v !== 0, "Amount must be non-zero"),
  txType: z.enum(["admin_adjustment", "refund", "promo_bonus"]),
  reason: z.string().trim().min(3).max(200),
});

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
  const parsed = adjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("admin_adjust_wallet", {
    p_target_user_id: parsed.data.targetUserId,
    p_amount_credits: parsed.data.amountCredits,
    p_tx_type: parsed.data.txType,
    p_reason: parsed.data.reason,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
