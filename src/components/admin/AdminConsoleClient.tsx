"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BarChart3,
  Check,
  Copy,
  CreditCard,
  FolderKanban,
  Gift,
  Layers,
  LifeBuoy,
  Loader2,
  Megaphone,
  QrCode,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { BrandLogo } from "@/components/layout/Logo";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { formatDateTime } from "@/lib/utils";
import type { PlatformService, ServicePricingModel, ServiceStatus } from "@/lib/services/types";

type AdminTab =
  | "overview"
  | "recharges"
  | "services"
  | "users"
  | "templates"
  | "giftcards"
  | "wallets"
  | "support"
  | "settings";

export interface AdminConsoleProps {
  adminName: string;
  adminEmail: string;
  stats: {
    totalUsers: number;
    activeUsers: number;
    totalProjects: number;
    totalUsage: number;
    openTickets: number;
    giftCardsCount: number;
    pendingRecharges: number;
  };
  services: PlatformService[];
  users: Array<{
    id: string;
    email: string;
    full_name: string;
    is_active: boolean;
    created_at: string;
    balance_credits: number;
    roles: string[];
  }>;
  templates: Array<{
    id: string;
    slug: string;
    name: string;
    name_hi: string;
    is_active: boolean;
    is_premium: boolean;
  }>;
  giftCards: Array<{
    id: string;
    code_hint: string;
    credits: number;
    monetary_value_inr: number;
    status: string;
    batch_label: string | null;
    expires_at: string | null;
    created_at: string;
  }>;
  walletTransactions: Array<{
    id: string;
    user_id: string;
    tx_type: string;
    amount_credits: number;
    balance_after: number;
    description: string;
    created_at: string;
  }>;
  supportRequests: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    created_at: string;
  }>;
  rechargeRequests: Array<{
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
  }>;
  settings: Record<string, Record<string, unknown>>;
}

const TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Analytics", icon: BarChart3 },
  { id: "recharges", label: "UPI Recharges", icon: QrCode },
  { id: "services", label: "Services & Pricing", icon: Layers },
  { id: "users", label: "Users & Wallets", icon: Users },
  { id: "templates", label: "Templates", icon: FolderKanban },
  { id: "giftcards", label: "Gift Cards", icon: Gift },
  { id: "wallets", label: "Transactions", icon: Wallet },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "settings", label: "Site & UPI", icon: Settings },
];

export function AdminConsoleClient(props: AdminConsoleProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [services, setServices] = useState(props.services);
  const [giftCards, setGiftCards] = useState(props.giftCards);
  const [tickets, setTickets] = useState(props.supportRequests);
  const [recharges, setRecharges] = useState(props.rechargeRequests);
  const [users, setUsers] = useState(props.users);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Gift card generator form
  const [gcCount, setGcCount] = useState(5);
  const [gcCredits, setGcCredits] = useState(50);
  const [gcInr, setGcInr] = useState(50);
  const [gcBatch, setGcBatch] = useState("LAUNCH-2027");
  const [generatedCodes, setGeneratedCodes] = useState<string[]>([]);
  const [copiedCodes, setCopiedCodes] = useState(false);

  // Wallet adjustment form
  const [adjUserId, setAdjUserId] = useState(props.users[0]?.id ?? "");
  const [adjAmount, setAdjAmount] = useState(10);
  const [adjType, setAdjType] = useState<"admin_adjustment" | "refund" | "promo_bonus">("admin_adjustment");
  const [adjReason, setAdjReason] = useState("");

  // Settings form state
  const paymentsObj = (props.settings.payments_enabled ?? {}) as { enabled?: boolean; message?: string };
  const redeemObj = (props.settings.wallet_redemption_enabled ?? {}) as { enabled?: boolean; message?: string };
  const bannerObj = (props.settings.announcement_banner ?? {}) as {
    enabled?: boolean;
    title?: string;
    message?: string;
    link?: string;
  };
  const [paymentsEnabled, setPaymentsEnabled] = useState(Boolean(paymentsObj.enabled));
  const [redeemEnabled, setRedeemEnabled] = useState(Boolean(redeemObj.enabled));
  const [bannerEnabled, setBannerEnabled] = useState(bannerObj.enabled !== false);
  const [bannerTitle, setBannerTitle] = useState(bannerObj.title ?? "Now Live");
  const [bannerMessage, setBannerMessage] = useState(
    bannerObj.message ??
      "Shok Sandesh Maker with exact A4 1-up, 2-up, and 4-up vector printing is now live for free!"
  );

  // UPI QR settings state (0% gateway fee manual recharge)
  const upiObj = (props.settings.upi_config ?? {}) as {
    enabled?: boolean;
    upi_id?: string;
    payee_name?: string;
    qr_image_url?: string;
    credits_per_inr?: number;
    min_amount_inr?: number;
    max_amount_inr?: number;
    instructions?: string;
  };
  const [upiEnabled, setUpiEnabled] = useState(upiObj.enabled !== false);
  const [upiId, setUpiId] = useState(upiObj.upi_id ?? "");
  const [payeeName, setPayeeName] = useState(upiObj.payee_name ?? "ROHIT TOOLS");
  const [qrImageUrl, setQrImageUrl] = useState(upiObj.qr_image_url ?? "");
  const [creditsPerInr, setCreditsPerInr] = useState(Number(upiObj.credits_per_inr ?? 1));
  const [minAmountInr, setMinAmountInr] = useState(Number(upiObj.min_amount_inr ?? 10));
  const [maxAmountInr, setMaxAmountInr] = useState(Number(upiObj.max_amount_inr ?? 10000));
  const [upiInstructions, setUpiInstructions] = useState(
    upiObj.instructions ??
      "UPI ऐप से पेमेंट करें और 12 अंकों का UTR / Transaction ID भरें। Admin जांचकर तुरंत Wallet में बैलेंस जोड़ देगा।"
  );

  const handleRechargeDecision = async (requestId: string, action: "approve" | "reject") => {
    setSavingKey(requestId);
    try {
      const res = await fetch("/api/admin/recharges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          action,
          adminNotes: action === "approve" ? "Verified in UPI" : "UTR not matched",
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Action failed");
        return;
      }
      setRecharges((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, status: action === "approve" ? "approved" : "rejected" } : r
        )
      );
      if (action === "approve" && typeof payload.balance_credits === "number") {
        const matched = recharges.find((r) => r.id === requestId);
        if (matched) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === matched.user_id ? { ...u, balance_credits: payload.balance_credits } : u
            )
          );
        }
      }
      toast.success(
        action === "approve" ? "Recharge approved & wallet credited!" : "Recharge request rejected."
      );
    } finally {
      setSavingKey(null);
    }
  };

  const updateService = async (
    id: string,
    patch: { status?: ServiceStatus; pricing_model?: ServicePricingModel; credit_cost?: number; is_featured?: boolean }
  ) => {
    setSavingKey(id);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Could not update service");
        return;
      }
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      toast.success("Service updated.");
    } finally {
      setSavingKey(null);
    }
  };

  const handleGenerateGiftCards = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("gen-gc");
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          count: Number(gcCount),
          credits: Number(gcCredits),
          monetaryValueInr: Number(gcInr),
          batchLabel: gcBatch,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Could not generate gift cards");
        return;
      }
      setGeneratedCodes(payload.codes ?? []);
      toast.success(`Generated ${payload.count} secure gift card code(s)! Copy them now.`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleGiftCard = async (id: string, nextStatus: "active" | "disabled") => {
    setSavingKey(id);
    try {
      const res = await fetch("/api/admin/gift-cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (!res.ok) {
        toast.error("Failed to update gift card status.");
        return;
      }
      setGiftCards((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)));
      toast.success(`Gift card ${nextStatus}.`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleAdjustWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjUserId) return;
    setSavingKey("adj-wallet");
    try {
      const res = await fetch("/api/admin/wallet-adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: adjUserId,
          amountCredits: Number(adjAmount),
          txType: adjType,
          reason: adjReason,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Adjustment failed");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === adjUserId ? { ...u, balance_credits: payload.balance_credits } : u))
      );
      setAdjReason("");
      toast.success(`Wallet updated. New balance: ${payload.balance_credits} credits`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleUpdateTicket = async (id: string, status: string) => {
    setSavingKey(id);
    try {
      const res = await fetch("/api/admin/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        toast.error("Failed to update ticket");
        return;
      }
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      toast.success(`Ticket marked ${status}.`);
    } finally {
      setSavingKey(null);
    }
  };

  const saveSetting = async (key: string, value: Record<string, unknown>) => {
    setSavingKey(key);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value, is_public: true }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Could not save setting");
        return;
      }
      toast.success(`Saved setting: ${key}`);
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 lg:min-h-screen bg-slate-900 text-slate-200 flex flex-col shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            <span className="font-bold tracking-tight text-white">ROHIT TOOLS</span>
          </div>
          <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30">Admin</Badge>
        </div>

        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white mt-0 lg:mt-3"
          >
            ← Back to User Dashboard
          </Link>
        </nav>

        <div className="hidden lg:block border-t border-slate-800 p-4 space-y-2">
          <div className="px-2">
            <p className="text-xs font-semibold text-white truncate">{props.adminName}</p>
            <p className="text-[11px] text-slate-400 truncate">{props.adminEmail}</p>
          </div>
          <SignOutButton className="text-slate-300 hover:bg-slate-800 hover:text-red-300" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Authorized Administrator Console • All changes are enforced via PostgreSQL RLS
            </p>
          </div>
          <div className="hidden sm:block">
            <BrandLogo compact />
          </div>
        </div>

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "Pending UPI Recharges", value: recharges.filter((r) => r.status === "pending").length, note: "Click UPI Recharges to approve" },
              { label: "Total Registered Users", value: props.stats.totalUsers, note: `${props.stats.activeUsers} active` },
              { label: "Total Service Usage", value: props.stats.totalUsage, note: "Across all tools" },
              { label: "Saved Projects", value: props.stats.totalProjects, note: "Private user drafts" },
              { label: "Configured Services", value: services.length, note: `${services.filter((s) => s.status === "active").length} live` },
              { label: "Open Support Tickets", value: props.stats.openTickets, note: "From /contact form" },
            ].map((stat) => (
              <Card key={stat.label} className="p-5">
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-1">{stat.note}</p>
              </Card>
            ))}
          </div>
        )}

        {/* UPI RECHARGE APPROVAL QUEUE */}
        {activeTab === "recharges" && (
          <Card className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">UPI Recharge Requests (1-Click Approve)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Match UTR in your PhonePe/GPay app, then click Approve to atomically credit the user&apos;s wallet.
                </p>
              </div>
              <Badge variant="warning">
                {recharges.filter((r) => r.status === "pending").length} Pending
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Amount / Credits</th>
                    <th className="px-4 py-3">UTR Number</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recharges.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                        No UPI recharge requests yet.
                      </td>
                    </tr>
                  ) : (
                    recharges.map((req) => (
                      <tr key={req.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{req.user_email}</p>
                          <p className="text-[11px] text-slate-500">
                            {formatDateTime(req.created_at)}
                            {req.payer_note ? ` • ${req.payer_note}` : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          ₹{req.amount_inr} → {req.credits_requested} cr
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-800">{req.utr_number}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              req.status === "approved"
                                ? "success"
                                : req.status === "rejected"
                                  ? "danger"
                                  : "warning"
                            }
                          >
                            {req.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {req.status === "pending" ? (
                            <div className="inline-flex gap-2">
                              <Button
                                size="sm"
                                variant="success"
                                disabled={savingKey === req.id}
                                onClick={() => handleRechargeDecision(req.id, "approve")}
                              >
                                <Check className="h-3.5 w-3.5" /> Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={savingKey === req.id}
                                onClick={() => handleRechargeDecision(req.id, "reject")}
                                className="text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* SERVICES & PRICING */}
        {activeTab === "services" && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Pricing Model</th>
                    <th className="px-4 py-3">Credit Cost</th>
                    <th className="px-4 py-3 text-center">Featured</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map((svc) => (
                    <tr key={svc.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{svc.name}</p>
                        <p className="text-xs text-slate-500">{svc.slug}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          className="h-9 text-xs w-36"
                          value={svc.status}
                          disabled={savingKey === svc.id}
                          onChange={(e) =>
                            updateService(svc.id, { status: e.target.value as ServiceStatus })
                          }
                        >
                          <option value="active">Active (Live)</option>
                          <option value="coming_soon">Coming Soon</option>
                          <option value="inactive">Inactive</option>
                          <option value="maintenance">Maintenance</option>
                        </Select>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          className="h-9 text-xs w-32"
                          value={svc.pricing_model}
                          disabled={savingKey === svc.id}
                          onChange={(e) =>
                            updateService(svc.id, {
                              pricing_model: e.target.value as ServicePricingModel,
                            })
                          }
                        >
                          <option value="free">Free</option>
                          <option value="credit">Credit</option>
                          <option value="premium">Premium</option>
                        </Select>
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          min={0}
                          className="h-9 text-xs w-24"
                          defaultValue={svc.credit_cost}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (!Number.isNaN(next) && next !== svc.credit_cost) {
                              updateService(svc.id, { credit_cost: Math.max(0, Math.floor(next)) });
                            }
                          }}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Switch
                          checked={svc.is_featured}
                          onCheckedChange={(v) => updateService(svc.id, { is_featured: v })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* USERS & WALLET ADJUSTMENTS */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">
                Manual Wallet Adjustment / Refund (Atomic RPC)
              </h2>
              <form onSubmit={handleAdjustWallet} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <div className="space-y-1 md:col-span-1">
                  <Label className="text-xs">User</Label>
                  <Select value={adjUserId} onChange={(e) => setAdjUserId(e.target.value)} className="h-9 text-xs">
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.email}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Credits (+/-)</Label>
                  <Input
                    type="number"
                    value={adjAmount}
                    onChange={(e) => setAdjAmount(Number(e.target.value))}
                    className="h-9 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Type</Label>
                  <Select
                    value={adjType}
                    onChange={(e) => setAdjType(e.target.value as typeof adjType)}
                    className="h-9 text-xs"
                  >
                    <option value="admin_adjustment">Admin Adjustment</option>
                    <option value="refund">Refund</option>
                    <option value="promo_bonus">Promo Bonus</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Audit Reason</Label>
                  <Input
                    value={adjReason}
                    onChange={(e) => setAdjReason(e.target.value)}
                    placeholder="Reason required"
                    className="h-9 text-xs"
                    required
                  />
                </div>
                <Button type="submit" size="sm" disabled={savingKey === "adj-wallet" || !adjUserId}>
                  {savingKey === "adj-wallet" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Apply
                </Button>
              </form>
            </Card>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Roles</th>
                      <th className="px-4 py-3 text-right">Wallet Credits</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                          No registered users yet.
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900">{u.full_name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {u.roles.map((r) => (
                                <Badge key={r} variant={r === "user" ? "secondary" : "default"}>
                                  {r}
                                </Badge>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-900">
                            {u.balance_credits}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {formatDateTime(u.created_at)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* TEMPLATES */}
        {activeTab === "templates" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {props.templates.map((tpl) => (
              <Card key={tpl.id} className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant={tpl.is_active ? "success" : "secondary"}>
                    {tpl.is_active ? "Active" : "Hidden"}
                  </Badge>
                  <Badge variant="secondary">{tpl.slug}</Badge>
                </div>
                <h3 className="font-semibold text-slate-900">{tpl.name}</h3>
                <p className="font-hindi text-xs text-slate-600">{tpl.name_hi}</p>
              </Card>
            ))}
          </div>
        )}

        {/* GIFT CARDS */}
        {activeTab === "giftcards" && (
          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Generate Gift Card Batch</h2>
                <p className="text-xs text-slate-500">
                  Only SHA-256 hashes are saved in PostgreSQL. Raw codes are shown once upon generation.
                </p>
              </div>
              <form onSubmit={handleGenerateGiftCards} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                <div>
                  <Label className="text-xs">Count (max 50)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={gcCount}
                    onChange={(e) => setGcCount(Number(e.target.value))}
                    className="h-9 mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Credits per Card</Label>
                  <Input
                    type="number"
                    min={1}
                    value={gcCredits}
                    onChange={(e) => setGcCredits(Number(e.target.value))}
                    className="h-9 mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Value (INR)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={gcInr}
                    onChange={(e) => setGcInr(Number(e.target.value))}
                    className="h-9 mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Batch Label</Label>
                  <Input
                    value={gcBatch}
                    onChange={(e) => setGcBatch(e.target.value)}
                    className="h-9 mt-1"
                  />
                </div>
                <Button type="submit" size="sm" disabled={savingKey === "gen-gc"}>
                  {savingKey === "gen-gc" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Generate
                </Button>
              </form>

              {generatedCodes.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-900">
                      Generated Codes (Save now — won&apos;t be shown again!)
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCodes.join("\n"));
                        setCopiedCodes(true);
                        setTimeout(() => setCopiedCodes(false), 2000);
                      }}
                    >
                      {copiedCodes ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy All
                    </Button>
                  </div>
                  <pre className="text-xs font-mono text-emerald-900 bg-white rounded-lg p-3 border border-emerald-200 overflow-x-auto">
                    {generatedCodes.join("\n")}
                  </pre>
                </div>
              )}
            </Card>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Code Hint</th>
                      <th className="px-4 py-3">Credits</th>
                      <th className="px-4 py-3">Batch</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {giftCards.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                          No gift cards generated yet.
                        </td>
                      </tr>
                    ) : (
                      giftCards.map((card) => (
                        <tr key={card.id}>
                          <td className="px-4 py-3 font-mono text-xs">****-{card.code_hint}</td>
                          <td className="px-4 py-3 font-semibold">{card.credits}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{card.batch_label ?? "—"}</td>
                          <td className="px-4 py-3">
                            <Badge variant={card.status === "active" ? "success" : "secondary"}>
                              {card.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {card.status === "active" || card.status === "disabled" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleToggleGiftCard(
                                    card.id,
                                    card.status === "active" ? "disabled" : "active"
                                  )
                                }
                              >
                                {card.status === "active" ? "Disable" : "Activate"}
                              </Button>
                            ) : (
                              <span className="text-xs text-slate-400">Locked</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* WALLET TRANSACTIONS */}
        {activeTab === "wallets" && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">Balance After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {props.walletTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No wallet transactions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    props.walletTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(tx.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary">{tx.tx_type}</Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{tx.description}</td>
                        <td
                          className={`px-4 py-3 text-right font-semibold ${
                            tx.amount_credits >= 0 ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {tx.amount_credits >= 0 ? `+${tx.amount_credits}` : tx.amount_credits}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">{tx.balance_after}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* SUPPORT TICKETS */}
        {activeTab === "support" && (
          <Card className="divide-y divide-slate-100">
            {tickets.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No support requests yet.</div>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{t.subject}</h3>
                      <Badge variant={t.status === "open" ? "warning" : "secondary"}>{t.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      {t.name} • {t.email} • {formatDateTime(t.created_at)}
                    </p>
                    <p className="text-sm text-slate-700 mt-1">{t.message}</p>
                  </div>
                  <Select
                    className="h-9 text-xs w-36 shrink-0"
                    value={t.status}
                    onChange={(e) => handleUpdateTicket(t.id, e.target.value)}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </Select>
                </div>
              ))
            )}
          </Card>
        )}

        {/* SITE, UPI QR & ANNOUNCEMENTS */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <Card className="p-6 space-y-4 border-emerald-200">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <QrCode className="h-5 w-5 text-emerald-600" />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      UPI QR & Recharge Settings (₹0 Fee)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Enter your UPI ID — a scannable QR code generates automatically on the user&apos;s Wallet page!
                    </p>
                  </div>
                </div>
                <Switch checked={upiEnabled} onCheckedChange={setUpiEnabled} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Your UPI ID</Label>
                  <Input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="example@ybl or name@upi"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Payee Display Name</Label>
                  <Input
                    value={payeeName}
                    onChange={(e) => setPayeeName(e.target.value)}
                    placeholder="ROHIT TOOLS"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Credits per ₹1</Label>
                  <Input
                    type="number"
                    min={1}
                    value={creditsPerInr}
                    onChange={(e) => setCreditsPerInr(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Min Recharge (₹)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={minAmountInr}
                    onChange={(e) => setMinAmountInr(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Max Recharge (₹)</Label>
                  <Input
                    type="number"
                    min={10}
                    value={maxAmountInr}
                    onChange={(e) => setMaxAmountInr(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Custom QR Image URL (Optional — leave blank for auto QR)</Label>
                <Input
                  value={qrImageUrl}
                  onChange={(e) => setQrImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Instructions Shown to Users</Label>
                <Textarea
                  rows={2}
                  value={upiInstructions}
                  onChange={(e) => setUpiInstructions(e.target.value)}
                />
              </div>

              <Button
                onClick={() =>
                  saveSetting("upi_config", {
                    enabled: upiEnabled,
                    upi_id: upiId.trim(),
                    payee_name: payeeName.trim() || "ROHIT TOOLS",
                    qr_image_url: qrImageUrl.trim(),
                    credits_per_inr: Math.max(1, Number(creditsPerInr)),
                    min_amount_inr: Math.max(1, Number(minAmountInr)),
                    max_amount_inr: Math.max(10, Number(maxAmountInr)),
                    instructions: upiInstructions.trim(),
                  })
                }
                disabled={savingKey === "upi_config"}
              >
                Save UPI Settings
              </Button>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <CreditCard className="h-5 w-5 text-blue-600" />
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Future Payment & Wallet Controls
                  </h2>
                  <p className="text-xs text-slate-500">
                    Keep live payments OFF until Phase 4 gateway setup is complete.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-900">Online Payment Gateway</p>
                  <p className="text-xs text-slate-500">Placeholder toggle — gateway inactive at launch</p>
                </div>
                <Switch
                  checked={paymentsEnabled}
                  onCheckedChange={(v) => {
                    setPaymentsEnabled(v);
                    saveSetting("payments_enabled", {
                      enabled: v,
                      mode: v ? "active" : "disabled",
                      message: v
                        ? "Online payments are enabled."
                        : "Online payments will launch in a future phase.",
                    });
                  }}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-t border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-900">Gift Card Redemption</p>
                  <p className="text-xs text-slate-500">Controls atomic RPC gift card redemption</p>
                </div>
                <Switch
                  checked={redeemEnabled}
                  onCheckedChange={(v) => {
                    setRedeemEnabled(v);
                    saveSetting("wallet_redemption_enabled", { enabled: v });
                  }}
                />
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Megaphone className="h-5 w-5 text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Homepage Announcement Banner</h2>
              </div>
              <div className="flex items-center justify-between">
                <Label>Show announcement banner</Label>
                <Switch checked={bannerEnabled} onCheckedChange={setBannerEnabled} />
              </div>
              <div className="space-y-1.5">
                <Label>Badge Title</Label>
                <Input value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Announcement Message</Label>
                <Textarea
                  rows={2}
                  value={bannerMessage}
                  onChange={(e) => setBannerMessage(e.target.value)}
                />
              </div>
              <Button
                onClick={() =>
                  saveSetting("announcement_banner", {
                    enabled: bannerEnabled,
                    title: bannerTitle,
                    message: bannerMessage,
                    link: "/services/shok-sandesh-maker",
                  })
                }
                disabled={savingKey === "announcement_banner"}
              >
                Save Announcement
              </Button>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
