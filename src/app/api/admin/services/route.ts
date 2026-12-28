import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { adminServiceUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !session.isAdmin) {
    return NextResponse.json({ error: "Forbidden: admin access required" }, { status: 403 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = adminServiceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { id, ...updates } = parsed.data;
  const { data, error } = await supabase
    .from("services")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  revalidatePath("/services");
  revalidatePath("/pricing");
  revalidatePath("/dashboard");
  return NextResponse.json({ service: data });
}
