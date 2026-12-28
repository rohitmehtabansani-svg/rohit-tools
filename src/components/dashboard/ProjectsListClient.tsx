"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ExternalLink, FolderOpen, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

export interface SavedProjectItem {
  id: string;
  title: string;
  status: string;
  updated_at: string;
  service_slug: string;
  service_name: string;
  template_name?: string | null;
}

export function ProjectsListClient({ initialProjects }: { initialProjects: SavedProjectItem[] }) {
  const [projects, setProjects] = useState(initialProjects);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Could not delete project");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success("Project deleted.");
    } finally {
      setDeletingId(null);
    }
  };

  if (projects.length === 0) {
    return (
      <Card className="p-12 text-center space-y-3">
        <FolderOpen className="h-10 w-10 text-slate-300 mx-auto" />
        <h3 className="text-base font-semibold text-slate-900">No saved projects yet</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Create a Shok Sandesh card and click <strong>Save</strong> to store it privately inside
          your account for editing and re-printing anytime.
        </p>
        <Link href="/services/shok-sandesh-maker" className="inline-block pt-2">
          <Button>Open Shok Sandesh Maker</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {projects.map((project) => (
        <Card key={project.id} className="p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-hindi text-base font-semibold text-slate-900 truncate">
                {project.title}
              </h3>
              <Badge variant="secondary" className="capitalize shrink-0">
                {project.status}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              {project.service_name}
              {project.template_name ? ` • ${project.template_name}` : ""}
            </p>
            <p className="text-[11px] text-slate-400">
              Last updated: {formatDateTime(project.updated_at)}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <Link href={`/services/${project.service_slug}?project=${project.id}`}>
              <Button size="sm">
                <ExternalLink className="h-3.5 w-3.5" /> Open & Edit
              </Button>
            </Link>
            <Button
              size="sm"
              variant="outline"
              disabled={deletingId === project.id}
              onClick={() => handleDelete(project.id)}
              className="text-red-600 hover:bg-red-50 hover:border-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
