"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  Loader2,
  Lock,
  QrCode,
  Send,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { formatDateTime } from "@/lib/utils";

export interface WalletTxItem {
  id: string;
  tx_type: string;
  amount_credits: number;
  balance_before: number;
  balance_after: number;
  description: string;
  created_at: string;
}

export interface RechargeRequestItem {
  id: string;
  amount_inr: number;
  credits_requested: number;
  utr_number: string;
  status: string;
  admin_notes?: string | null;
  created_at: string;
  reviewed_at?: string | null;
}

export interface UpiConfig {
  enabled: boolean;
  upi_id: string;
  payee_name: string;
  qr_image_url: string;
  credits_per_inr: number;
  min_amount_inr: number;
  max_amount_inr: number;
  instructions: string;
}

const QUICK_AMOUNTS = [50, 100, 200, 500];

export function WalletClient({
  initialBalance,
  lifetimeCredited,
  lifetimeDebited,
  transactions,
  initialRechargeRequests,
  upiConfig,
  redemptionEnabled,
}: {
  initialBalance: number;
  lifetimeCredited: number;
  lifetimeDebited: number;
  transactions: WalletTxItem[];
  initialRechargeRequests: RechargeRequestItem[];
  upiConfig: UpiConfig;
  redemptionEnabled: boolean;
}) {
  const [balance, setBalance] = useState(initialBalance);
  const [requests, setRequests] = useState<RechargeRequestItem[]>(initialRechargeRequests);
  const [amountInr, setAmountInr] = useState<number>(Math.max(100, upiConfig.min_amount_inr || 10));
  const [utrNumber, setUtrNumber] = useState("");
  const [payerNote, setPayerNote] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [submittingRecharge, setSubmittingRecharge] = useState(false);

  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  const upiId = upiConfig.upi_id?.trim() || "";
  const creditsPreview = Math.floor(Math.max(0, amountInr) * Math.max(1, upiConfig.credits_per_inr || 1));
  const upiUri = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiConfig.payee_name || "ROHIT TOOLS")}&am=${Math.max(1, amountInr).toFixed(2)}&cu=INR&tn=${encodeURIComponent("Wallet Recharge")}`
    : "";

  useEffect(() => {
    if (!upiUri || upiConfig.qr_image_url) {
      setQrDataUrl("");
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(upiUri, { width: 220, margin: 2 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [upiUri, upiConfig.qr_image_url]);

  const handleSubmitRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRecharge(true);
    try {
      const res = await fetch("/api/wallet/recharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountInr: Number(amountInr),
          utrNumber,
          payerNote,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Could not submit recharge request");
        return;
      }
      if (payload.request) {
        setRequests((prev) => [payload.request, ...prev]);
      }
      setUtrNumber("");
      setPayerNote("");
      toast.success("Recharge request submitted! Admin will approve shortly.");
    } finally {
      setSubmittingRecharge(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedeeming(true);
    try {
      const res = await fetch("/api/wallet/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Redemption unavailable");
        return;
      }
      setBalance(payload.balance_credits);
      setCode("");
      toast.success(`Redeemed +${payload.credits_awarded} credits!`);
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Wallet Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 border-blue-200 bg-blue-50/40">
          <div className="flex items-center justify-between text-blue-700 text-xs font-semibold">
            <span>Available Balance</span>
            <Wallet className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{balance} Credits</p>
          <p className="text-xs text-slate-600 mt-1">
            ₹1 = {upiConfig.credits_per_inr || 1} Credit
          </p>
        </Card>
        <Card className="p-5">
          <div className="text-slate-500 text-xs font-medium">Total Added</div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{lifetimeCredited}</p>
          <p className="text-xs text-slate-500 mt-1">UPI recharges & gift cards</p>
        </Card>
        <Card className="p-5">
          <div className="text-slate-500 text-xs font-medium">Total Used</div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{lifetimeDebited}</p>
          <p className="text-xs text-slate-500 mt-1">Service charges deducted</p>
        </Card>
      </div>

      {/* Zero-Fee UPI QR + UTR Wallet Recharge */}
      <Card className="p-6 space-y-5 border-emerald-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Wallet Recharge (UPI QR • 0% Fee)
              </h2>
              <p className="text-xs text-slate-500">
                {upiConfig.instructions ||
                  "Pay via PhonePe / GPay / Paytm, enter UTR number, and Admin will credit your wallet."}
              </p>
            </div>
          </div>
          <Badge variant={upiConfig.enabled ? "success" : "secondary"}>
            {upiConfig.enabled ? "Active • ₹0 Gateway Fee" : "Temporarily Paused"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
          {/* QR Box */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col items-center text-center space-y-3">
            {upiConfig.qr_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={upiConfig.qr_image_url}
                alt="UPI QR Code"
                className="h-44 w-44 rounded-lg border border-slate-200 bg-white p-1 object-contain"
              />
            ) : qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="Generated UPI QR Code"
                className="h-44 w-44 rounded-lg border border-slate-200 bg-white p-1"
              />
            ) : (
              <div className="h-44 w-44 rounded-lg border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center p-4 text-xs text-slate-500">
                <QrCode className="h-8 w-8 text-slate-300 mb-2" />
                Admin can set UPI ID in Admin Panel → Settings
              </div>
            )}

            {upiId && (
              <div className="w-full space-y-2">
                <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs">
                  <span className="font-mono text-slate-800 truncate">{upiId}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(upiId);
                      toast.success("UPI ID copied!");
                    }}
                    className="text-blue-600 hover:text-blue-700 cursor-pointer shrink-0"
                    title="Copy UPI ID"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <a href={upiUri} className="block">
                  <Button variant="outline" size="sm" className="w-full">
                    <Smartphone className="h-3.5 w-3.5" /> Pay ₹{amountInr} in UPI App
                  </Button>
                </a>
              </div>
            )}
          </div>

          {/* Recharge Form */}
          <form onSubmit={handleSubmitRecharge} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recharge-amount">Recharge Amount (₹ INR)</Label>
              <div className="flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountInr(amt)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer transition ${
                      amountInr === amt
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
              <Input
                id="recharge-amount"
                type="number"
                min={upiConfig.min_amount_inr || 10}
                max={upiConfig.max_amount_inr || 10000}
                required
                value={amountInr}
                onChange={(e) => setAmountInr(Number(e.target.value))}
                disabled={!upiConfig.enabled}
              />
              <p className="text-xs text-slate-500">
                You will receive <strong className="text-emerald-700">{creditsPreview} Credits</strong>{" "}
                after admin verification.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="recharge-utr">UTR / Transaction ID (after payment)</Label>
              <Input
                id="recharge-utr"
                required
                placeholder="Enter 12-digit UTR / Ref number"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                disabled={!upiConfig.enabled}
                className="uppercase tracking-wide"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="recharge-note">Payer Name / Note (Optional)</Label>
              <Input
                id="recharge-note"
                placeholder="Your PhonePe / GPay name"
                value={payerNote}
                onChange={(e) => setPayerNote(e.target.value)}
                disabled={!upiConfig.enabled}
              />
            </div>

            <Button type="submit" disabled={!upiConfig.enabled || submittingRecharge}>
              {submittingRecharge ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Submit Recharge Request
            </Button>
          </form>
        </div>
      </Card>

      {/* Recharge Requests Status */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Your Recharge Requests</h2>
        </div>
        {requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No recharge requests submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">UTR Number</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Admin Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(req.created_at)}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      ₹{req.amount_inr} ({req.credits_requested} cr)
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">{req.utr_number}</td>
                    <td className="px-5 py-3">
                      {req.status === "approved" ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Approved
                        </Badge>
                      ) : req.status === "rejected" ? (
                        <Badge variant="danger">
                          <XCircle className="h-3 w-3" /> Rejected
                        </Badge>
                      ) : (
                        <Badge variant="warning">
                          <Clock className="h-3 w-3" /> Pending
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">{req.admin_notes ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Gift Card Redemption Box */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">Have a Gift Card / Coupon?</h2>
          </div>
          <Badge variant={redemptionEnabled ? "success" : "secondary"}>
            {redemptionEnabled ? "Active" : "Optional (Admin Toggle)"}
          </Badge>
        </div>
        <form onSubmit={handleRedeem} className="flex flex-col sm:flex-row gap-3">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="RT-XXXX-XXXX-XXXX"
            disabled={!redemptionEnabled}
            className="uppercase tracking-wider"
          />
          <Button type="submit" variant="outline" disabled={!redemptionEnabled || redeeming || !code.trim()}>
            {redeeming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : redemptionEnabled ? (
              <Gift className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Redeem
          </Button>
        </form>
      </Card>

      {/* Immutable Ledger */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Credit Transaction History</h2>
        </div>
        {transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No credit transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3 text-right">Credits</th>
                  <th className="px-5 py-3 text-right">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(tx.created_at)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="secondary">{tx.tx_type.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{tx.description}</td>
                    <td
                      className={`px-5 py-3 text-right font-semibold ${
                        tx.amount_credits >= 0 ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {tx.amount_credits >= 0 ? `+${tx.amount_credits}` : tx.amount_credits}
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-slate-900">
                      {tx.balance_after}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
