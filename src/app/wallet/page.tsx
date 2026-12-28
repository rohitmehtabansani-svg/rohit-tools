import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  WalletClient,
  type RechargeRequestItem,
  type UpiConfig,
  type WalletTxItem,
} from "@/components/dashboard/WalletClient";
import { requireUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const DEFAULT_UPI: UpiConfig = {
  enabled: true,
  upi_id: "",
  payee_name: "ROHIT TOOLS",
  qr_image_url: "",
  credits_per_inr: 1,
  min_amount_inr: 10,
  max_amount_inr: 10000,
  instructions:
    "UPI ऐप से पेमेंट करें और 12 अंकों का UTR / Transaction ID भरें। Admin जांचकर तुरंत Wallet में बैलेंस जोड़ देगा।",
};

export default async function WalletPage() {
  const user = await requireUser("/wallet");
  const supabase = await createClient();

  let balance = 0;
  let lifetimeCredited = 0;
  let lifetimeDebited = 0;
  let transactions: WalletTxItem[] = [];
  let rechargeRequests: RechargeRequestItem[] = [];
  let settings: Record<string, Record<string, unknown>> = {};

  if (supabase) {
    const [walletRes, txRes, reqRes, settingsRes] = await Promise.all([
      supabase
        .from("user_wallets")
        .select("balance_credits, lifetime_credited, lifetime_debited")
        .eq("user_id", user.userId)
        .maybeSingle(),
      supabase
        .from("wallet_transactions")
        .select("id, tx_type, amount_credits, balance_before, balance_after, description, created_at")
        .eq("user_id", user.userId)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("wallet_recharge_requests")
        .select("id, amount_inr, credits_requested, utr_number, status, admin_notes, created_at, reviewed_at")
        .eq("user_id", user.userId)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("admin_settings")
        .select("key, value")
        .in("key", ["upi_config", "wallet_redemption_enabled"]),
    ]);

    balance = walletRes.data?.balance_credits ?? 0;
    lifetimeCredited = walletRes.data?.lifetime_credited ?? 0;
    lifetimeDebited = walletRes.data?.lifetime_debited ?? 0;
    transactions = (txRes.data as WalletTxItem[]) ?? [];
    rechargeRequests = (reqRes.data as RechargeRequestItem[]) ?? [];
    for (const row of settingsRes.data ?? []) {
      settings[row.key] = (row.value as Record<string, unknown>) ?? {};
    }
  }

  const redemptionCfg = settings.wallet_redemption_enabled as { enabled?: boolean } | undefined;
  const upiRaw = (settings.upi_config ?? {}) as Partial<UpiConfig>;
  const upiConfig: UpiConfig = { ...DEFAULT_UPI, ...upiRaw };

  return (
    <DashboardShell userName={user.fullName} userEmail={user.email} isAdmin={user.isAdmin}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Wallet & Recharge
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            0% fee UPI QR recharge, gift card redemption, and complete charge history.
          </p>
        </div>

        <WalletClient
          initialBalance={balance}
          lifetimeCredited={lifetimeCredited}
          lifetimeDebited={lifetimeDebited}
          transactions={transactions}
          initialRechargeRequests={rechargeRequests}
          upiConfig={upiConfig}
          redemptionEnabled={Boolean(redemptionCfg?.enabled)}
        />
      </div>
    </DashboardShell>
  );
}
