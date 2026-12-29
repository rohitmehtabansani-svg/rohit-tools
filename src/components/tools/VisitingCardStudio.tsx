"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

type VcTemplate = "corporate-blue" | "dark-gold" | "left-stripe" | "minimal-white";

export function VisitingCardStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [template, setTemplate] = useState<VcTemplate>("corporate-blue");
  const [businessName, setBusinessName] = useState("ROHIT DIGITAL STUDIO");
  const [tagline, setTagline] = useState("Printing • Online Services • Designing");
  const [personName, setPersonName] = useState("Rohit Kumar");
  const [designation, setDesignation] = useState("Proprietor");
  const [phone, setPhone] = useState("+91 98XXXXXX01");
  const [email, setEmail] = useState("contact@example.com");
  const [website, setWebsite] = useState("www.example.com");
  const [address, setAddress] = useState("Main Road, Bhawanathpur, Jharkhand");
  const [logoUrl, setLogoUrl] = useState("");
  const [copies, setCopies] = useState<1 | 4 | 10>(10);
  const [showQr, setShowQr] = useState(true);
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (!showQr) return;
    const vcard = `BEGIN:VCARD\nFN:${personName}\nORG:${businessName}\nTEL:${phone}\nEMAIL:${email}\nURL:${website}\nEND:VCARD`;
    QRCode.toDataURL(vcard, { width: 120, margin: 1 }).then(setQrUrl).catch(() => {});
  }, [personName, businessName, phone, email, website, showQr]);

  const handleLogo = (file: File | null) => {
    if (!file) return;
    const check = validateImageUpload(file);
    if (!check.valid) return toast.error(check.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setLogoUrl(r.result);
    r.readAsDataURL(file);
  };

  const renderCard = () => {
    const isDark = template === "dark-gold";
    const accent = isDark ? "#d4af37" : template === "left-stripe" ? "#0f766e" : "#1d4ed8";
    const bg = isDark ? "#111827" : "#ffffff";
    const fg = isDark ? "#f9fafb" : "#0f172a";

    return (
      <div
        className="font-hindi relative overflow-hidden box-border flex flex-col justify-between"
        style={{
          width: "90mm",
          height: "54mm",
          background: bg,
          color: fg,
          border: `0.35mm solid ${isDark ? "#374151" : "#cbd5e1"}`,
          padding: template === "left-stripe" ? "4mm 5mm 4mm 7mm" : "4.5mm 5.5mm",
        }}
      >
        {template === "left-stripe" && (
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "3.5mm", background: accent }} />
        )}
        {template === "corporate-blue" && (
          <div style={{ position: "absolute", right: 0, top: 0, width: "28mm", height: "4mm", background: accent, borderBottomLeftRadius: "6mm" }} />
        )}
        {template === "dark-gold" && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "1.6mm", background: accent }} />
        )}

        <div className="flex items-start justify-between gap-2 relative z-10">
          <div className="flex items-center gap-2 min-w-0">
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="logo" style={{ width: "9mm", height: "9mm", objectFit: "contain" }} className="shrink-0" />
            )}
            <div className="min-w-0">
              <div className="font-bold leading-tight truncate" style={{ fontSize: "10.5pt", color: isDark ? accent : fg }}>
                {businessName}
              </div>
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
  };

  return (
    <>
      <style media="print">{`
        @page { size: A4 portrait !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 210mm !important; height: 297mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader
          title="Visiting Card Maker"
          subtitle="Standard 90 × 54 mm • 10 Cards per A4 Sheet with Cut Lines"
          isAuthenticated={isAuthenticated}
          onPrint={() => window.print()}
        />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Template</Label>
                <Select className="h-9 text-xs mt-1" value={template} onChange={(e) => setTemplate(e.target.value as VcTemplate)}>
                  <option value="corporate-blue">Corporate Blue</option>
                  <option value="dark-gold">Dark & Gold</option>
                  <option value="left-stripe">Left Teal Stripe</option>
                  <option value="minimal-white">Minimal Clean</option>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Cards / A4</Label>
                <Select className="h-9 text-xs mt-1" value={String(copies)} onChange={(e) => setCopies(Number(e.target.value) as 1 | 4 | 10)}>
                  <option value="1">1 Card</option>
                  <option value="4">4 Cards</option>
                  <option value="10">10 Cards (2×5)</option>
                </Select>
              </div>
            </div>

            <div><Label className="text-xs">Business / Shop Name</Label><Input className="font-hindi h-8 text-xs mt-1" value={businessName} onChange={(e) => setBusinessName(e.target.value)} /></div>
            <div><Label className="text-xs">Tagline / Services</Label><Input className="font-hindi h-8 text-xs mt-1" value={tagline} onChange={(e) => setTagline(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Your Name</Label><Input className="font-hindi h-8 text-xs mt-1" value={personName} onChange={(e) => setPersonName(e.target.value)} /></div>
              <div><Label className="text-xs">Role</Label><Input className="h-8 text-xs mt-1" value={designation} onChange={(e) => setDesignation(e.target.value)} /></div>
            </div>
            <div><Label className="text-xs">Phone / WhatsApp</Label><Input className="h-8 text-xs mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div><Label className="text-xs">Email</Label><Input className="h-8 text-xs mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><Label className="text-xs">Website (Optional)</Label><Input className="h-8 text-xs mt-1" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
            <div><Label className="text-xs">Address</Label><Input className="font-hindi h-8 text-xs mt-1" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            <div><Label className="text-xs">Logo (Optional)</Label><input type="file" accept="image/*" onChange={(e) => handleLogo(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-700">Auto vCard QR Code</span>
              <Switch checked={showQr} onCheckedChange={setShowQr} />
            </div>
          </aside>

          <main className="p-8 flex flex-col items-center gap-6 overflow-auto">
            <p className="text-xs font-semibold text-slate-600">Live Preview (90 × 54 mm)</p>
            <div className="shadow-xl rounded" style={{ transform: "scale(1.35)", transformOrigin: "top center", marginBottom: "28mm" }}>
              {renderCard()}
            </div>
            <p className="text-xs text-slate-500">
              Prints <strong>{copies} exact-size card{copies > 1 ? "s" : ""}</strong> on A4 Portrait with cutting guides.
            </p>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">
        <div
          className="a4-print-sheet bg-white box-border grid justify-center content-center"
          style={{
            width: "210mm",
            height: "297mm",
            gridTemplateColumns: copies === 1 ? "90mm" : "90mm 90mm",
            gap: "3mm",
            padding: "8mm",
          }}
        >
          {Array.from({ length: copies }).map((_, idx) => (
            <div key={idx} style={{ border: "0.2mm dashed #94a3b8", padding: "0.5mm" }}>
              {renderCard()}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
