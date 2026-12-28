import { PublicShell } from "@/components/layout/PublicShell";
import { Card } from "@/components/ui/card";
import { getPublicSettings } from "@/lib/services/server-catalog";

export const metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for ROHIT TOOLS.",
};

const DEFAULT_SECTIONS = [
  {
    heading: "1. Data Isolation & Ownership",
    body: "Every account on ROHIT TOOLS has strictly isolated private storage and saved projects protected by PostgreSQL Row Level Security (RLS). Other users cannot view or modify your designs, contact details, or uploaded assets.",
  },
  {
    heading: "2. Information We Collect",
    body: "We collect only the account information needed to authenticate you (email, name, optional phone), project data you explicitly save, and uploaded images used inside your designs.",
  },
  {
    heading: "3. File Uploads & Exports",
    body: "Uploaded images are stored in private user-scoped storage buckets and validated for file type and size (maximum 5 MB). Generated PDFs are created strictly for your download or print session.",
  },
  {
    heading: "4. Future Payments & Wallet",
    body: "No live payment card data is collected during the initial launch phase. When wallet and gift card features launch, all transactions will run through secure server-side atomic ledgers.",
  },
];

export default async function PrivacyPage() {
  const settings = await getPublicSettings();
  const doc = settings.privacy_policy as
    | { title?: string; updated_at?: string; sections?: Array<{ heading: string; body: string }> }
    | undefined;
  const sections = doc?.sections?.length ? doc.sections : DEFAULT_SECTIONS;

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="p-8 sm:p-10 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-3xl font-bold text-slate-900">{doc?.title ?? "Privacy Policy"}</h1>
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
