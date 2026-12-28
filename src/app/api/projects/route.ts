import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { projectSaveSchema } from "@/lib/validation/schemas";

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ projects: [], configured: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("user_projects")
    .select("id, title, status, updated_at, created_at, services(slug, name), card_templates(slug, name)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ projects: data ?? [], configured: true });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured yet. Add credentials in .env.local." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = projectSaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid project data" }, { status: 400 });
  }

  const { serviceSlug, templateSlug, title, status, data, layoutConfig } = parsed.data;

  const { data: serviceRow, error: serviceErr } = await supabase
    .from("services")
    .select("id")
    .eq("slug", serviceSlug)
    .maybeSingle();

  if (serviceErr || !serviceRow) {
    return NextResponse.json({ error: "Service not found in database." }, { status: 404 });
  }

  let templateId: string | null = null;
  if (templateSlug) {
    const { data: tplRow } = await supabase
      .from("card_templates")
      .select("id")
      .eq("service_id", serviceRow.id)
      .eq("slug", templateSlug)
      .maybeSingle();
    templateId = tplRow?.id ?? null;
  }

  const { data: created, error } = await supabase
    .from("user_projects")
    .insert({
      user_id: user.id,
      service_id: serviceRow.id,
      template_id: templateId,
      title,
      status,
      data,
      layout_config: layoutConfig,
    })
    .select("id, title, status, created_at, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Record free/active usage counter without failing save on counter errors
  await supabase.rpc("record_service_usage", { p_service_slug: serviceSlug }).then(undefined, () => {});

  return NextResponse.json({ project: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = projectSaveSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Project ID and valid data are required" }, { status: 400 });
  }

  const { id, title, status, data, layoutConfig } = parsed.data;

  const { data: updated, error } = await supabase
    .from("user_projects")
    .update({
      title,
      status,
      data,
      layout_config: layoutConfig,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, title, status, updated_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!updated) {
    return NextResponse.json({ error: "Project not found or access denied" }, { status: 404 });
  }

  return NextResponse.json({ project: updated });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Project ID required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("user_projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
