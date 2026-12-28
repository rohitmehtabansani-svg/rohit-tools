import { Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ContactForm } from "@/components/public/ContactForm";
import { Card } from "@/components/ui/card";
import { getPublicSettings } from "@/lib/services/server-catalog";

export const metadata = {
  title: "Contact & Support",
  description: "Contact the ROHIT TOOLS support team.",
};

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const siteCfg = settings.site_config as { support_email?: string } | undefined;

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Contact & Support</h1>
          <p className="mt-2 text-sm text-slate-600">
            Have a question, template suggestion, or technical issue? Send us a message directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <Card className="p-5 space-y-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-semibold text-slate-900">Email Support</h2>
              <p className="text-xs text-slate-600">
                {siteCfg?.support_email ?? "support@rohittools.in"}
              </p>
            </Card>
            <Card className="p-5 space-y-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-semibold text-slate-900">Feature Requests</h2>
              <p className="text-xs text-slate-600">
                Suggest templates, print formats, or new tools for upcoming phases.
              </p>
            </Card>
            <Card className="p-5 space-y-2">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-semibold text-slate-900">Tracked Tickets</h2>
              <p className="text-xs text-slate-600">
                Every request is securely stored and reviewed from the ROHIT TOOLS Admin Panel.
              </p>
            </Card>
          </div>

          <Card className="lg:col-span-2 p-6 sm:p-8">
            <ContactForm />
          </Card>
        </div>
      </div>
    </PublicShell>
  );
}
