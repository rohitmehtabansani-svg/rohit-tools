import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/services/types";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  fullName: string;
  phone: string | null;
  businessName: string | null;
  preferredLanguage: "en" | "hi";
  roles: AppRole[];
  isAdmin: boolean;
  isSuperAdmin: boolean;
}

// Per-request deduplicated auth lookup (prevents double Supabase round-trips in one render)
export const getSessionUser = cache(async (): Promise<AuthenticatedContext | null> => {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const [profileRes, rolesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, phone, business_name, preferred_language")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
  ]);

  const roles: AppRole[] =
    rolesRes.data && rolesRes.data.length > 0
      ? (rolesRes.data.map((r) => r.role) as AppRole[])
      : ["user"];

  const isSuperAdmin = roles.includes("super_admin");
  const isAdmin = isSuperAdmin || roles.includes("admin");

  return {
    userId: user.id,
    email: user.email ?? "",
    fullName:
      profileRes.data?.full_name ||
      (user.user_metadata?.full_name as string | undefined) ||
      (user.email?.split("@")[0] ?? "User"),
    phone: profileRes.data?.phone ?? null,
    businessName: profileRes.data?.business_name ?? null,
    preferredLanguage: profileRes.data?.preferred_language === "hi" ? "hi" : "en",
    roles,
    isAdmin,
    isSuperAdmin,
  };
});

export async function requireUser(nextPath = "/dashboard"): Promise<AuthenticatedContext> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function requireAdmin(): Promise<AuthenticatedContext> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (!user.isAdmin) {
    redirect("/dashboard?error=unauthorized");
  }
  return user;
}
