"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

type VcTemplate = "corporate-blue" | "dark-gold" | "left-stripe" | "minimal-white" | "wave-gradient" | "rounded-pro";

export function VisitingCardStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [template, setTemplate] = useState<VcTemplate>("corporate-blue");
  const [side, setSide] = useState<"front" | "back">("front");
  const [businessName, setBusinessName] = useState("ROHIT DIGITAL STUDIO");
  const [tagline, setTagline] = useState("Printing • Online Services • Designing");
  const [servicesList, setServicesList] = useState("Shok Sandesh • Fee Cards • ID Cards • Passport Photos • Online Forms • Xerox & Print");
  const [personName, setPersonName] = useState("Rohit Kumar");
  const [designation, setDesignation] = useState("Proprietor");
  const [phone, setPhone] = useState("+91 98XXXXXX01");
  const [email, setEmail] = useState("contact@example.com");
  const [website, setWebsite] = useState("rohit-tools.vercel.app");
  const [upiId, setUpiId] = useState("");
  const [address, setAddress] = useState("Main Road, Bhawanathpur, Jharkhand");
  const [accentColor, setAccentColor] = useState("#1d4ed8");
  const [logoUrl, setLogoUrl] = useState("");
  const [copies, setCopies] = useState<1 | 4 | 8 | 10>(10);
  const [showQr, setShowQr] = useState(true);
  const [qrMode, setQrMode] = useState<"vcard" | "upi">("vcard");
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (!showQr) return;
    const content =
      qrMode === "upi" && upiId.trim()
        ? `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent(businessName)}&cu=INR`
        : `BEGIN:VCARD\nFN:${personName}\nORG:${businessName}\nTEL:${phone}\nEMAIL:${email}\nURL:${website}\nEND:VCARD`;
    QRCode.toDataURL(content, { width: 140, margin: 1 }).then(setQrUrl).catch(() => {});
  }, [personName, businessName, phone, email, website, upiId, qrMode, showQr]);

  const handleLogo = (file: File | null) => {
    if (!file) return;
    const check = validateImageUpload(file);
    if (!check.valid) return toast.error(check.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setLogoUrl(r.result);
    r.readAsDataURL(file);
  };

  const isDark = template === "dark-gold";
  const accent = template === "dark-gold" ? "#d4af37" : accentColor;
  const bg = isDark ? "#111827" : "#ffffff";
  const fg = isDark ? "#f9fafb" : "#0f172a";

  const renderFront = () => (
    <div
      className="font-hindi relative overflow-hidden box-border flex flex-col justify-between"
      style={{
        width: "90mm",
        height: "54mm",
        background: bg,
        color: fg,
        border: `0.35mm solid ${isDark ? "#374151" : "#cbd5e1"}`,
        borderRadius: template === "rounded-pro" ? "3mm" : "0mm",
        padding: template === "left-stripe" ? "4mm 5mm 4mm 7mm" : "4.5mm 5.5mm",
      }}
    >
      {template === "left-stripe" && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "3.5mm", background: accent }} />}
      {template === "corporate-blue" && <div style={{ position: "absolute", right: 0, top: 0, width: "28mm", height: "4mm", background: accent, borderBottomLeftRadius: "6mm" }} />}
      {template === "dark-gold" && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "1.6mm", background: accent }} />}
      {template === "wave-gradient" && (
        <svg viewBox="0 0 200 40" preserveAspectRatio="none" style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "11mm", opacity: 0.2 }}>
          <path d="M0 15 Q60 40 120 15 T200 10 L200 40 L0 40 Z" fill={accent} />
        </svg>
      )}

      <div className="flex items-start justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="logo" style={{ width: "9mm", height: "9mm", objectFit: "contain" }} className="shrink-0" />
          )}
          <div className="min-w-0">
            <div className="font-bold leading-tight truncate" style={{ fontSize: "10.5pt", color: isDark ? accent : fg }}>{businessName}</div>
            <div style={{ fontSize: "5.8pt", opacity: 0.78 }} className="truncate">{tagline}</div>
          </div>
        </div>
        {showQr && qrUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrUrl} alt="QR" style={{ width: "11mm", height: "11mm", background: "#fff", padding: "0.4mm", borderRadius: "1mm" }} />
        )}
      </div>

      <div className="relative z-10 my-1">
        <div className="font-bold" style={{ fontSize: "10.2pt", color: accent }}>{personName}</div>
        <div style={{ fontSize: "6.4pt", opacity: 0.8 }}>{designation}</div>
      </div>

      <div className="relative z-10 space-y-0.5 border-t pt-1.5" style={{ borderColor: isDark ? "#374151" : "#e2e8f0", fontSize: "6.2pt" }}>
        <div>☎ {phone} &nbsp;|&nbsp; ✉ {email}</div>
        {website && <div>🌐 {website}</div>}
        <div className="truncate">📍 {address}</div>
      </div>
    </div>
  );

  const renderBack = () => (
    <div
      className="font-hindi relative overflow-hidden box-border flex flex-col items-center justify-center text-center p-4 gap-1.5"
      style={{
        width: "90mm",
        height: "54mm",
        background: isDark ? "#0f172a" : accent,
        color: "#ffffff",
        borderRadius: template === "rounded-pro" ? "3mm" : "0mm",
      }}
    >
      {logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="logo" style={{ width: "12mm", height: "12mm", objectFit: "contain", background: "#fff", borderRadius: "2mm", padding: "1mm" }} />
      )}
      <div className="font-bold" style={{ fontSize: "11pt", color: isDark ? "#d4af37" : "#ffffff" }}>{businessName}</div>
      <div style={{ fontSize: "6pt", opacity: 0.92 }} className="max-w-[74mm] leading-snug">{servicesList}</div>
      {showQr && qrUrl && (
        <div className="flex flex-col items-center gap-0.5 mt-0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrUrl} alt="QR" style={{ width: "13mm", height: "13mm", background: "#fff", padding: "0.5mm", borderRadius: "1mm" }} />
          <span style={{ fontSize: "4.6pt", opacity: 0.9 }}>
            {qrMode === "upi" ? "Scan to Pay via UPI" : "Scan to Save Contact"}
          </span>
        </div>
      )}
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 portrait !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 210mm !important; height: 297mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Visiting Card Maker Pro" subtitle="6 Templates • Front & Back • vCard / UPI QR • 10-up A4" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => setSide("front")} className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${side === "front" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200"}`}>Front Side</button>
              <button type="button" onClick={() => setSide("back")} className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${side === "back" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200"}`}>Back Side</button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Select className="h-8 text-xs" value={template} onChange={(e) => setTemplate(e.target.value as VcTemplate)}>
                <option value="corporate-blue">Corporate Corner</option>
                <option value="dark-gold">Dark & Gold</option>
                <option value="left-stripe">Left Stripe</option>
                <option value="wave-gradient">Soft Wave</option>
                <option value="rounded-pro">Rounded Modern</option>
                <option value="minimal-white">Minimal Clean</option>
              </Select>
              <Select className="h-8 text-xs" value={String(copies)} onChange={(e) => setCopies(Number(e.target.value) as 1 | 4 | 8 | 10)}>
                <option value="1">1 Card</option>
                <option value="4">4 Cards</option>
                <option value="8">8 Cards</option>
                <option value="10">10 Cards (2×5)</option>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Accent Color</span>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-7 w-10 rounded cursor-pointer border border-slate-200" />
            </div>

            <div><Label className="text-xs">Business / Shop Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={businessName} onChange={(e) => setBusinessName(e.target.value)} /></div>
            <div><Label className="text-xs">Tagline</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={tagline} onChange={(e) => setTagline(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Your Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={personName} onChange={(e) => setPersonName(e.target.value)} /></div>
              <div><Label className="text-xs">Designation</Label><Input className="h-8 text-xs mt-0.5" value={designation} onChange={(e) => setDesignation(e.target.value)} /></div>
            </div>
            <div><Label className="text-xs">Phone / WhatsApp</Label><Input className="h-8 text-xs mt-0.5" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div><Label className="text-xs">Email</Label><Input className="h-8 text-xs mt-0.5" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><Label className="text-xs">Website</Label><Input className="h-8 text-xs mt-0.5" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
            <div><Label className="text-xs">Address</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            <div><Label className="text-xs">Services List (Back Side)</Label><Textarea rows={2} className="font-hindi text-xs mt-0.5" value={servicesList} onChange={(e) => setServicesList(e.target.value)} /></div>
            <div><Label className="text-xs">Logo (Optional)</Label><input type="file" accept="image/*" onChange={(e) => handleLogo(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-700 font-medium">Show QR Code</span>
                <Switch checked={showQr} onCheckedChange={setShowQr} />
              </div>
              {showQr && (
                <div className="space-y-2">
                  <Select className="h-8 text-xs" value={qrMode} onChange={(e) => setQrMode(e.target.value as "vcard" | "upi")}>
                    <option value="vcard">Contact vCard QR (Save Number)</option>
                    <option value="upi">UPI Payment QR (Scan to Pay)</option>
                  </Select>
                  {qrMode === "upi" && (
                    <Input className="h-8 text-xs" placeholder="yourname@ybl" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                  )}
                </div>
              )}
            </div>
          </aside>

          <main className="p-8 flex flex-col items-center gap-6 overflow-auto">
            <p className="text-xs font-semibold text-slate-600">
              {side === "front" ? "Front Side" : "Back Side"} Live Preview (90 × 54 mm)
            </p>
            <div className="shadow-xl rounded" style={{ transform: "scale(1.35)", transformOrigin: "top center", marginBottom: "28mm" }}>
              {side === "front" ? renderFront() : renderBack()}
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">
        <div className="a4-print-sheet bg-white box-border grid justify-center content-center" style={{ width: "210mm", height: "297mm", gridTemplateColumns: copies === 1 ? "90mm" : "90mm 90mm", gap: "3mm", padding: "8mm" }}>
          {Array.from({ length: copies }).map((_, idx) => (
            <div key={idx} style={{ border: "0.2mm dashed #94a3b8", padding: "0.5mm" }}>
              {side === "front" ? renderFront() : renderBack()}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
