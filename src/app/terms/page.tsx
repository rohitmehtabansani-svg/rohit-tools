import { PublicShell } from "@/components/layout/PublicShell";
import { Card } from "@/components/ui/card";
import { getPublicSettings } from "@/lib/services/server-catalog";

export const metadata = {
  title: "Terms and Conditions",
  description: "Terms and conditions for using ROHIT TOOLS.",
};

const DEFAULT_SECTIONS = [
  {
    heading: "1. Acceptance of Terms",
    body: "By creating an account or using services on ROHIT TOOLS, you agree to use the platform lawfully and respect the intellectual property and dignity of individuals represented in printed documents.",
  },
  {
    heading: "2. Independent SaaS Platform",
    body: "ROHIT TOOLS is an independent multi-service online platform. Services may be offered as free, credit-based, or premium tools as configured by platform administrators.",
  },
  {
    heading: "3. Account Responsibility",
    body: "You are responsible for maintaining the confidentiality of your login credentials and reviewing all spellings, dates, and phone numbers before printing or distributing cards and documents.",
  },
  {
    heading: "4. Future Credits & Gift Cards",
    body: "Credits and gift card codes (once activated) are non-transferable, validated strictly on the server, subject to expiry rules, and recorded in an immutable transaction ledger.",
  },
];

export default async function TermsPage() {
  const settings = await getPublicSettings();
  const doc = settings.terms_and_conditions as
    | { title?: string; updated_at?: string; sections?: Array<{ heading: string; body: string }> }
    | undefined;
  const sections = doc?.sections?.length ? doc.sections : DEFAULT_SECTIONS;

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="p-8 sm:p-10 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-3xl font-bold text-slate-900">
              {doc?.title ?? "Terms and Conditions"}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Last updated: {doc?.updated_at ?? "2026-12-28"} • Editable from Admin Settings
            </p>
          </div>
          <div className="space-y-5">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">{section.heading}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
              </section>
            ))}
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}
