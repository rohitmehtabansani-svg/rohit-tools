import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProfileClient } from "@/components/dashboard/ProfileClient";
import { requireUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser("/profile");

  return (
    <DashboardShell userName={user.fullName} userEmail={user.email} isAdmin={user.isAdmin}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile & Settings</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Manage your account information, language preference, and security settings.
          </p>
        </div>

        <ProfileClient
          userId={user.userId}
          email={user.email}
          initialFullName={user.fullName}
          initialPhone={user.phone ?? ""}
          initialBusinessName={user.businessName ?? ""}
          initialLanguage={user.preferredLanguage}
        />
      </div>
    </DashboardShell>
  );
}
