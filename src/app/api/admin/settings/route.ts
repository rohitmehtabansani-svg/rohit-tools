import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { adminSettingUpdateSchema } from "@/lib/validation/schemas";

export async function PUT(request: Request) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: admin access required" }, { status: 403 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = adminSettingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid setting" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("admin_settings")
    .upsert(
      {
        key: parsed.data.key,
        value: parsed.data.value,
        is_public: parsed.data.is_public ?? true,
        updated_by: session.userId,
      },
      { onConflict: "key" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ setting: data });
}
