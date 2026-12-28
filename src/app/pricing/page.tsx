import Link from "next/link";
import { CheckCircle2, Info, ShieldCheck, Wallet } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPublicCatalog, getPublicSettings } from "@/lib/services/server-catalog";

export const metadata = {
  title: "Pricing & Credits",
  description: "Dynamic freemium and credit-based service pricing for ROHIT TOOLS.",
};

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const [{ services }, settings] = await Promise.all([getPublicCatalog(), getPublicSettings()]);
  const paymentsCfg = settings.payments_enabled as { enabled?: boolean; message?: string } | undefined;

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <Badge className="mb-3">Transparent Database-Driven Pricing</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Pricing & Future Credit Model
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            All service prices are loaded dynamically from the database and configurable by
            administrators — never hardcoded in the frontend.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900">
            <strong>Payments Status:</strong>{" "}
            {paymentsCfg?.enabled
              ? "Live credit purchases and gift card redemptions are active."
              : paymentsCfg?.message ??
                "Online payments are intentionally paused for the initial launch phase. Active launch tools are free to use, while our wallet & gift card backend is fully ready for Phase 4."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border-emerald-200">
            <Badge variant="success">Free Model</Badge>
            <h2 className="text-xl font-bold text-slate-900 mt-3">Free Services</h2>
            <p className="text-sm text-slate-600 mt-1">Available at zero credit cost.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Instant browser editing
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Exact A4 print & PDF export
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Private saved projects
              </li>
            </ul>
          </Card>

          <Card className="p-6 border-amber-200">
            <Badge variant="warning">Credit Model</Badge>
            <h2 className="text-xl font-bold text-slate-900 mt-3">Credit-Based Services</h2>
            <p className="text-sm text-slate-600 mt-1">Server-verified pay-per-use credits.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-amber-600" /> Atomic DB credit deduction
              </li>
              <li className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-amber-600" /> One-time gift card codes
              </li>
              <li className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-amber-600" /> Immutable audit ledger
              </li>
            </ul>
          </Card>

          <Card className="p-6 border-indigo-200">
            <Badge variant="premium">Premium Model</Badge>
            <h2 className="text-xl font-bold text-slate-900 mt-3">Premium Services</h2>
            <p className="text-sm text-slate-600 mt-1">Advanced print & document workflows.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" /> High-volume batch generation
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" /> Custom templates & seals
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" /> Priority support channel
              </li>
            </ul>
          </Card>
        </div>

        {/* Dynamic Service Cost Table */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Service Credit Schedule</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live rates pulled directly from the service configuration table.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Service</th>
                  <th className="px-6 py-3 font-semibold">Category</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Model</th>
                  <th className="px-6 py-3 font-semibold text-right">Credit Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((svc) => (
                  <tr key={svc.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-medium text-slate-900">
                      <Link href={`/services/${svc.slug}`} className="hover:text-blue-600">
                        {svc.name}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{svc.category_name ?? "—"}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={svc.status === "active" ? "success" : "secondary"}>
                        {svc.status === "active" ? "Active" : "Coming Soon"}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 capitalize text-slate-700">{svc.pricing_model}</td>
                    <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                      {svc.credit_cost === 0 ? "Free" : `${svc.credit_cost} credits`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="text-center">
          <Link href="/register">
            <Button size="lg">Create Your Free Account</Button>
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
