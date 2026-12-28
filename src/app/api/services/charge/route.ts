import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const chargeSchema = z.object({
  serviceSlug: z.string().trim().min(2).max(80),
  referenceId: z.string().trim().max(120).optional(),
  description: z.string().trim().max(200).optional(),
});

// Server-verified service charge deduction (never trusts client price)
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = chargeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service request" }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("deduct_service_credits", {
    p_service_slug: parsed.data.serviceSlug,
    p_reference_id: parsed.data.referenceId ?? null,
    p_description: parsed.data.description ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
