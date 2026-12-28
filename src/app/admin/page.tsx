import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { requireAdmin } from "@/lib/auth/guards";
import { DEFAULT_SERVICES } from "@/lib/services/catalog";
import type { PlatformService } from "@/lib/services/types";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  let services: PlatformService[] = DEFAULT_SERVICES;
  let settings: Record<string, Record<string, unknown>> = {};

  let profiles: Array<{
    id: string;
    email: string;
    full_name: string;
    is_active: boolean;
    created_at: string;
    balance_credits: number;
    roles: string[];
  }> = [];
  let totalProjects = 0;
  let templates: Array<{
    id: string;
    slug: string;
    name: string;
    name_hi: string;
    is_active: boolean;
    is_premium: boolean;
  }> = [];
  let giftCards: Array<{
    id: string;
    code_hint: string;
    credits: number;
    monetary_value_inr: number;
    status: string;
    batch_label: string | null;
    expires_at: string | null;
    created_at: string;
  }> = [];
  let walletTransactions: Array<{
    id: string;
    user_id: string;
    tx_type: string;
    amount_credits: number;
    balance_after: number;
    description: string;
    created_at: string;
  }> = [];
  let supportRequests: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    created_at: string;
  }> = [];
  let rechargeRequests: Array<{
    id: string;
    user_id: string;
    user_email: string;
    amount_inr: number;
    credits_requested: number;
    utr_number: string;
    payer_note: string | null;
    status: string;
    admin_notes: string | null;
    created_at: string;
  }> = [];

  if (supabase) {
    const [profRes, rolesRes, walletsRes, projCountRes, tplRes, gcRes, txRes, supRes, rechRes, svcsRes, settingsRes] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, email, full_name, is_active, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase.from("user_roles").select("user_id, role"),
        supabase.from("user_wallets").select("user_id, balance_credits"),
        supabase.from("user_projects").select("id", { count: "exact", head: true }),
        supabase
          .from("card_templates")
          .select("id, slug, name, name_hi, is_active, is_premium")
          .order("sort_order", { ascending: true }),
        supabase
          .from("gift_cards")
          .select("id, code_hint, credits, monetary_value_inr, status, batch_label, expires_at, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("wallet_transactions")
          .select("id, user_id, tx_type, amount_credits, balance_after, description, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("support_requests")
          .select("id, name, email, subject, message, status, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("wallet_recharge_requests")
          .select("id, user_id, amount_inr, credits_requested, utr_number, payer_note, status, admin_notes, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("services")
          .select("*, service_categories(slug, name)")
          .order("sort_order", { ascending: true }),
        supabase.from("admin_settings").select("key, value"),
      ]);

    if (svcsRes.data?.length) {
      services = svcsRes.data.map((row) => {
        const cat = Array.isArray(row.service_categories)
          ? row.service_categories[0]
          : row.service_categories;
        return {
          id: row.id,
          slug: row.slug,
          category_id: row.category_id,
          category_slug: cat?.slug ?? undefined,
          category_name: cat?.name ?? undefined,
          name: row.name,
          short_description: row.short_description,
          description: row.description,
          icon: row.icon,
          thumbnail_url: row.thumbnail_url,
          status: row.status,
          pricing_model: row.pricing_model,
          credit_cost: row.credit_cost,
          is_featured: row.is_featured,
          sort_order: row.sort_order,
          usage_count: Number(row.usage_count ?? 0),
          config: (row.config as Record<string, unknown>) ?? {},
        };
      });
    }

    if (settingsRes.data?.length) {
      const map: Record<string, Record<string, unknown>> = {};
      for (const row of settingsRes.data) {
        map[row.key] = (row.value as Record<string, unknown>) ?? {};
      }
      settings = map;
    }

    const roleMap = new Map<string, string[]>();
    for (const r of rolesRes.data ?? []) {
      const list = roleMap.get(r.user_id) ?? [];
      list.push(r.role);
      roleMap.set(r.user_id, list);
    }

    const walletMap = new Map<string, number>();
    for (const w of walletsRes.data ?? []) {
      walletMap.set(w.user_id, w.balance_credits);
    }

    const emailMap = new Map<string, string>();
    profiles = (profRes.data ?? []).map((p) => {
      emailMap.set(p.id, p.email);
      return {
        ...p,
        balance_credits: walletMap.get(p.id) ?? 0,
        roles: roleMap.get(p.id) ?? ["user"],
      };
    });

    totalProjects = projCountRes.count ?? 0;
    templates = tplRes.data ?? [];
    giftCards = gcRes.data ?? [];
    walletTransactions = txRes.data ?? [];
    supportRequests = supRes.data ?? [];
    rechargeRequests = (rechRes.data ?? []).map((r) => ({
      ...r,
      user_email: emailMap.get(r.user_id) ?? r.user_id.slice(0, 8),
    }));
  }

  const totalUsage = services.reduce((sum, s) => sum + (s.usage_count || 0), 0);

  return (
    <AdminConsoleClient
      adminName={admin.fullName}
      adminEmail={admin.email}
      stats={{
        totalUsers: profiles.length,
        activeUsers: profiles.filter((p) => p.is_active).length,
        totalProjects,
        totalUsage,
        openTickets: supportRequests.filter((t) => t.status === "open").length,
        giftCardsCount: giftCards.length,
        pendingRecharges: rechargeRequests.filter((r) => r.status === "pending").length,
      }}
      services={services}
      users={profiles}
      templates={templates}
      giftCards={giftCards}
      walletTransactions={walletTransactions}
      supportRequests={supportRequests}
      rechargeRequests={rechargeRequests}
      settings={settings}
    />
  );
}
