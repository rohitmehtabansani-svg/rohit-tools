import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const decisionSchema = z.object({
  requestId: z.uuid(),
  action: z.enum(["approve", "reject"]),
  adminNotes: z.string().trim().max(240).optional(),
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
  const parsed = decisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const rpcName =
    parsed.data.action === "approve" ? "admin_approve_recharge" : "admin_reject_recharge";

  const { data, error } = await supabase.rpc(rpcName, {
    p_request_id: parsed.data.requestId,
    p_admin_notes: parsed.data.adminNotes ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
