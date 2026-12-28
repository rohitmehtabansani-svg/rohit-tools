import Link from "next/link";
import { Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  ProjectsListClient,
  type SavedProjectItem,
} from "@/components/dashboard/ProjectsListClient";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await requireUser("/projects");
  const supabase = await createClient();
  let projects: SavedProjectItem[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("user_projects")
      .select("id, title, status, updated_at, services(slug, name), card_templates(name)")
      .eq("user_id", user.userId)
      .order("updated_at", { ascending: false });

    projects = (data ?? []).map((row) => {
      const svc = Array.isArray(row.services) ? row.services[0] : row.services;
      const tpl = Array.isArray(row.card_templates) ? row.card_templates[0] : row.card_templates;
      return {
        id: row.id,
        title: row.title,
        status: row.status,
        updated_at: row.updated_at,
        service_slug: svc?.slug ?? "shok-sandesh-maker",
        service_name: svc?.name ?? "Shok Sandesh Maker",
        template_name: tpl?.name ?? null,
      };
    });
  }

  return (
    <DashboardShell userName={user.fullName} userEmail={user.email} isAdmin={user.isAdmin}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Saved Projects</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Private drafts accessible only by your account (RLS isolated).
            </p>
          </div>
          <Link href="/services/shok-sandesh-maker">
            <Button>
              <Plus className="h-4 w-4" /> New Shok Sandesh
            </Button>
          </Link>
        </div>

        <ProjectsListClient initialProjects={projects} />
      </div>
    </DashboardShell>
  );
}
