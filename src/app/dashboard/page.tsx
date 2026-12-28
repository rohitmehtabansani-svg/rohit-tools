import Link from "next/link";
import { ArrowRight, FolderKanban, PlusCircle, Sparkles, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ServiceIcon } from "@/components/layout/ServiceIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/guards";
import { getPublicCatalog } from "@/lib/services/server-catalog";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const supabase = await createClient();
  const { services } = await getPublicCatalog();

  let projectCount = 0;
  let walletBalance = 0;
  let recentProjects: Array<{ id: string; title: string; updated_at: string; status: string }> = [];

  if (supabase) {
    const [projRes, walletRes] = await Promise.all([
      supabase
        .from("user_projects")
        .select("id, title, updated_at, status", { count: "exact" })
        .eq("user_id", user.userId)
        .order("updated_at", { ascending: false })
        .limit(5),
      supabase
        .from("user_wallets")
        .select("balance_credits")
        .eq("user_id", user.userId)
        .maybeSingle(),
    ]);
    projectCount = projRes.count ?? 0;
    recentProjects = projRes.data ?? [];
    walletBalance = walletRes.data?.balance_credits ?? 0;
  }

  return (
    <DashboardShell userName={user.fullName} userEmail={user.email} isAdmin={user.isAdmin}>
      <div className="space-y-6">
        {/* Clean Print Portal Top Wallet Strip */}
        <Card className="p-5 sm:p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-100 uppercase tracking-wider">
                Welcome back, {user.fullName.split(" ")[0]}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <Wallet className="h-5 w-5 text-blue-200 self-center" />
                <span className="text-3xl font-bold">{walletBalance} Credits</span>
                <span className="text-xs text-blue-200">(Wallet Balance)</span>
              </div>
              <p className="text-xs text-blue-100 mt-1">
                All service charges are deducted automatically from this wallet.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link href="/wallet">
                <Button className="bg-white text-blue-700 hover:bg-blue-50">
                  <PlusCircle className="h-4 w-4" /> Recharge Wallet
                </Button>
              </Link>
              <Link href="/services/shok-sandesh-maker">
                <Button
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <Sparkles className="h-4 w-4" /> Shok Sandesh
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Simple Complete Print Portal Service List */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-slate-900">
              All Services ({services.length})
            </h1>
            <Link href="/wallet" className="text-xs font-medium text-blue-600 hover:underline">
              Wallet History →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {services.map((svc) => {
              const isActive = svc.status === "active";
              const isFree = svc.pricing_model === "free" || svc.credit_cost === 0;
              return (
                <Card
                  key={svc.id}
                  className={`p-4 flex flex-col justify-between gap-3 transition ${
                    isActive
                      ? "border-blue-200 hover:border-blue-400 hover:shadow-sm"
                      : "opacity-90"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isActive
                            ? "bg-blue-50 text-blue-600"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <ServiceIcon name={svc.icon} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-slate-900 truncate">
                          {svc.name}
                        </h2>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Badge variant={isFree ? "success" : "warning"}>
                            {isFree ? "Free" : `${svc.credit_cost} Credits`}
                          </Badge>
                          {!isActive && (
                            <span className="text-[11px] text-slate-400">Soon</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link href={`/services/${svc.slug}`}>
                    <Button
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      className="w-full"
                    >
                      {isActive ? "Start Work" : "View Info"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Recent Saved Work */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 inline-flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-blue-600" />
              Your Saved Projects ({projectCount})
            </h2>
            <Link href="/projects" className="text-xs font-medium text-blue-600 hover:underline">
              View all →
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <Card className="p-6 text-center text-sm text-slate-500">
              No saved projects yet. Open Shok Sandesh Maker to create and print your first card.
            </Card>
          ) : (
            <Card className="divide-y divide-slate-100">
              {recentProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/services/shok-sandesh-maker?project=${p.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition"
                >
                  <div>
                    <p className="font-hindi text-sm font-medium text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-500">Updated {formatDate(p.updated_at)}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {p.status}
                  </Badge>
                </Link>
              ))}
            </Card>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
