import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Layers } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ServiceIcon } from "@/components/layout/ServiceIcon";
import {
  ShokSandeshStudio,
  type InitialProjectPayload,
} from "@/components/shok-sandesh/ShokSandeshStudio";
import { SchoolFeeStudio } from "@/components/school-fee/SchoolFeeStudio";
import { IdCardStudio } from "@/components/tools/IdCardStudio";
import { VisitingCardStudio } from "@/components/tools/VisitingCardStudio";
import { ResumeStudio } from "@/components/tools/ResumeStudio";
import { CertificateStudio } from "@/components/tools/CertificateStudio";
import { InvitationCardStudio } from "@/components/tools/InvitationCardStudio";
import { DocumentGeneratorStudio } from "@/components/tools/DocumentGeneratorStudio";
import { PassportPhotoStudio } from "@/components/tools/PassportPhotoStudio";
import { PhotoEditorStudio } from "@/components/tools/PhotoEditorStudio";
import { PdfToolsStudio } from "@/components/tools/PdfToolsStudio";
import { QrCodeStudio } from "@/components/tools/QrCodeStudio";
import { InvoiceBillStudio } from "@/components/tools/InvoiceBillStudio";
import { MarriageBiodataStudio } from "@/components/tools/MarriageBiodataStudio";
import { PosterNoticeStudio } from "@/components/tools/PosterNoticeStudio";
import { TypingToolsStudio } from "@/components/tools/TypingToolsStudio";
import { SignatureStudio } from "@/components/tools/SignatureStudio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getSessionUser } from "@/lib/auth/guards";
import { getPublicCatalog } from "@/lib/services/server-catalog";
import { SERVICE_REGISTRY } from "@/lib/services/registry";
import { DEFAULT_SHOK_DATA, DEFAULT_SHOK_STYLE } from "@/lib/shok-sandesh/defaults";
import type { CardsPerPage, ShokSandeshData, ShokSandeshStyle } from "@/lib/shok-sandesh/types";
import { createClient } from "@/lib/supabase/server";

export default async function ServiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ project?: string }>;
}) {
  const { slug } = await params;
  const { project: projectId } = await searchParams;
  const [{ services }, session] = await Promise.all([getPublicCatalog(), getSessionUser()]);

  const service = services.find((s) => s.slug === slug);
  if (!service) {
    notFound();
  }

  // Modular Service Dispatch: Shok Sandesh Maker Studio
  if (slug === "shok-sandesh-maker") {
    let initialProject: InitialProjectPayload | null = null;
    if (projectId && session) {
      const supabase = await createClient();
      if (supabase) {
        const { data: row } = await supabase
          .from("user_projects")
          .select("id, title, data, layout_config")
          .eq("id", projectId)
          .eq("user_id", session.userId)
          .maybeSingle();

        if (row) {
          const layoutCfg = (row.layout_config as {
            style?: Partial<ShokSandeshStyle>;
            cardsPerPage?: CardsPerPage;
          }) ?? {};
          initialProject = {
            id: row.id,
            title: row.title,
            data: { ...DEFAULT_SHOK_DATA, ...(row.data as Partial<ShokSandeshData>) },
            style: { ...DEFAULT_SHOK_STYLE, ...(layoutCfg.style ?? {}) },
            cardsPerPage:
              layoutCfg.cardsPerPage === 1 ||
              layoutCfg.cardsPerPage === 2 ||
              layoutCfg.cardsPerPage === 4
                ? layoutCfg.cardsPerPage
                : 4,
          };
        }
      }
    }

    return (
      <ShokSandeshStudio
        isAuthenticated={Boolean(session)}
        initialProject={initialProject}
      />
    );
  }

  // Modular Service Dispatch: School Fee Card & Fee Receipt Maker
  if (slug === "school-fee-receipt-maker") {
    return <SchoolFeeStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "id-card-maker") {
    return <IdCardStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "visiting-card-maker") {
    return <VisitingCardStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "resume-maker") {
    return <ResumeStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "certificate-maker") {
    return <CertificateStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "invitation-card-maker") {
    return <InvitationCardStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "document-generator") {
    return <DocumentGeneratorStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "passport-photo-maker") {
    return <PassportPhotoStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "photo-editing-tools") {
    return <PhotoEditorStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "pdf-tools") {
    return <PdfToolsStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "qr-code-generator") {
    return <QrCodeStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "invoice-bill-maker") {
    return <InvoiceBillStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "biodata-maker") {
    return <MarriageBiodataStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "poster-banner-maker") {
    return <PosterNoticeStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "text-typing-tools") {
    return <TypingToolsStudio isAuthenticated={Boolean(session)} />;
  }
  if (slug === "signature-maker") {
    return <SignatureStudio isAuthenticated={Boolean(session)} />;
  }

  // Future Phase Service Preview Page (registered in SERVICE_REGISTRY)
  const meta = SERVICE_REGISTRY[slug];

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Services
        </Link>

        <Card className="p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-200">
              <ServiceIcon name={service.icon} className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  <Clock className="h-3 w-3" /> Planned Phase {meta?.plannedPhase ?? 5}
                </Badge>
                <Badge variant={service.pricing_model === "free" ? "success" : "warning"}>
                  {service.pricing_model === "free"
                    ? "Free Tool"
                    : `${service.credit_cost} Credits (${service.pricing_model})`}
                </Badge>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{service.name}</h1>
              <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
            </div>
          </div>

          {meta?.highlights && meta.highlights.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Planned Capabilities
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                {meta.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 flex items-start gap-3">
            <Layers className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
            <div className="text-xs text-slate-700 leading-relaxed">
              This service is already registered in our modular database catalog and service
              registry. It will be enabled here automatically from the Admin Panel once launched —
              no rebuild of authentication or billing required.
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/services/shok-sandesh-maker">
              <Button>Try Live Tool: Shok Sandesh Maker</Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline">Request Early Access</Button>
            </Link>
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}
