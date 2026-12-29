"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";

type QrKind = "upi" | "url" | "whatsapp" | "wifi" | "phone" | "text";

export function QrCodeStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [kind, setKind] = useState<QrKind>("upi");
  const [title, setTitle] = useState("SCAN & PAY");
  const [subtitle, setSubtitle] = useState("PhonePe • GPay • Paytm • BHIM");
  const [upiId, setUpiId] = useState("yourname@ybl");
  const [payeeName, setPayeeName] = useState("ROHIT TOOLS");
  const [upiAmount, setUpiAmount] = useState("");
  const [urlVal, setUrlVal] = useState("https://rohit-tools.vercel.app");
  const [phoneVal, setPhoneVal] = useState("919800000001");
  const [waMsg, setWaMsg] = useState("Namaste!");
  const [wifiSsid, setWifiSsid] = useState("MyShopWiFi");
  const [wifiPass, setWifiPass] = useState("12345678");
  const [textVal, setTextVal] = useState("Welcome to ROHIT TOOLS");
  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [qrUrl, setQrUrl] = useState("");

  const payload = (() => {
    if (kind === "upi") {
      const amt = upiAmount.trim() ? `&am=${encodeURIComponent(upiAmount.trim())}` : "";
      return `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent(payeeName.trim() || "Shop")}${amt}&cu=INR`;
    }
    if (kind === "url") return urlVal.trim() || "https://example.com";
    if (kind === "whatsapp") return `https://wa.me/${phoneVal.replace(/\D/g, "")}?text=${encodeURIComponent(waMsg)}`;
    if (kind === "wifi") return `WIFI:T:WPA;S:${wifiSsid};P:${wifiPass};;`;
    if (kind === "phone") return `tel:${phoneVal.trim()}`;
    return textVal || "ROHIT TOOLS";
  })();

  useEffect(() => {
    QRCode.toDataURL(payload, {
      width: 640,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, [payload, fgColor, bgColor]);

  const downloadPng = () => {
    if (!qrUrl) return;
    const a = document.createElement("a");
    a.href = qrUrl;
    a.download = `rohit-tools-qr-${kind}.png`;
    a.click();
    toast.success("High-res QR PNG downloaded!");
  };

  const renderPoster = () => (
    <div
      className="a4-print-sheet bg-white box-border flex flex-col items-center justify-center text-center p-12 gap-6"
      style={{ width: "210mm", height: "297mm" }}
    >
      <div className="w-full h-full border-4 border-double rounded-3xl flex flex-col items-center justify-center gap-6 p-10" style={{ borderColor: fgColor }}>
        <div className="text-5xl font-extrabold tracking-tight" style={{ color: fgColor }}>{title}</div>
        <div className="text-xl font-semibold text-slate-600">{payeeName}</div>
        {qrUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrUrl} alt="QR Code" style={{ width: "110mm", height: "110mm", border: `1mm solid ${fgColor}`, borderRadius: "6mm", padding: "3mm", background: bgColor }} />
        )}
        {kind === "upi" && (
          <div className="space-y-1">
            <div className="text-2xl font-mono font-bold text-slate-900">{upiId}</div>
            {upiAmount && <div className="text-xl font-bold text-emerald-700">Amount: ₹{upiAmount}</div>}
          </div>
        )}
        <div className="text-lg font-medium text-slate-500">{subtitle}</div>
      </div>
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 portrait !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 210mm !important; height: 297mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-50 flex flex-col">
        <StudioHeader title="QR Code & UPI Standee Maker" subtitle="UPI Payment • URL • WhatsApp • Wi-Fi • Phone • A4 Poster" isAuthenticated={isAuthenticated} onPrint={() => window.print()} printLabel="Print Standee">
          <Button variant="outline" size="sm" onClick={downloadPng} disabled={!qrUrl}>
            <Download className="h-3.5 w-3.5" /> PNG
          </Button>
        </StudioHeader>

        <div className="mx-auto max-w-5xl w-full p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3.5">
            <div>
              <Label className="text-xs font-bold">QR Type</Label>
              <Select className="h-9 text-xs mt-1" value={kind} onChange={(e) => {
                const k = e.target.value as QrKind;
                setKind(k);
                setTitle(k === "upi" ? "SCAN & PAY" : k === "wifi" ? "FREE WI-FI" : k === "whatsapp" ? "CHAT ON WHATSAPP" : "SCAN QR CODE");
              }}>
                <option value="upi">UPI Payment QR (PhonePe / GPay / Paytm)</option>
                <option value="whatsapp">WhatsApp Chat QR</option>
                <option value="wifi">Wi-Fi Auto Connect QR</option>
                <option value="url">Website / Link QR</option>
                <option value="phone">Phone Call QR</option>
                <option value="text">Plain Text QR</option>
              </Select>
            </div>

            <div><Label className="text-xs">Standee Heading</Label><Input className="h-8 text-xs mt-0.5" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div><Label className="text-xs">Shop / Display Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={payeeName} onChange={(e) => setPayeeName(e.target.value)} /></div>

            {kind === "upi" && (
              <>
                <div><Label className="text-xs">UPI ID</Label><Input className="h-8 text-xs mt-0.5" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@ybl" /></div>
                <div><Label className="text-xs">Fixed Amount ₹ (Optional)</Label><Input type="number" className="h-8 text-xs mt-0.5" value={upiAmount} onChange={(e) => setUpiAmount(e.target.value)} placeholder="Leave blank for any amount" /></div>
              </>
            )}
            {kind === "url" && <div><Label className="text-xs">Website URL</Label><Input className="h-8 text-xs mt-0.5" value={urlVal} onChange={(e) => setUrlVal(e.target.value)} /></div>}
            {(kind === "whatsapp" || kind === "phone") && <div><Label className="text-xs">Phone (with 91)</Label><Input className="h-8 text-xs mt-0.5" value={phoneVal} onChange={(e) => setPhoneVal(e.target.value)} /></div>}
            {kind === "whatsapp" && <div><Label className="text-xs">Pre-filled Message</Label><Input className="h-8 text-xs mt-0.5" value={waMsg} onChange={(e) => setWaMsg(e.target.value)} /></div>}
            {kind === "wifi" && (
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Wi-Fi Name</Label><Input className="h-8 text-xs mt-0.5" value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} /></div>
                <div><Label className="text-xs">Password</Label><Input className="h-8 text-xs mt-0.5" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} /></div>
              </div>
            )}
            {kind === "text" && <div><Label className="text-xs">Text</Label><Textarea rows={3} className="text-xs mt-0.5" value={textVal} onChange={(e) => setTextVal(e.target.value)} /></div>}

            <div><Label className="text-xs">Footer Subtitle</Label><Input className="h-8 text-xs mt-0.5" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} /></div>

            <div className="flex items-center gap-4 pt-1">
              <label className="text-xs flex items-center gap-2">QR Color <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-7 w-9 cursor-pointer" /></label>
              <label className="text-xs flex items-center gap-2">Background <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-7 w-9 cursor-pointer" /></label>
            </div>
          </Card>

          <Card className="p-6 flex flex-col items-center justify-center text-center gap-4">
            <div className="text-2xl font-extrabold" style={{ color: fgColor }}>{title}</div>
            <div className="text-sm font-semibold text-slate-600">{payeeName}</div>
            {qrUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrUrl} alt="QR preview" className="w-60 h-60 rounded-2xl border-2 p-2 shadow-sm" style={{ borderColor: fgColor, background: bgColor }} />
            )}
            <div className="text-xs text-slate-500">{subtitle}</div>
            <Button onClick={downloadPng} className="w-full max-w-xs">
              <Download className="h-4 w-4" /> Download High-Res QR PNG
            </Button>
          </Card>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderPoster()}</div>
    </>
  );
}
