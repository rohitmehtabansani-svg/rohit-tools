"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { validateImageUpload } from "@/lib/security/upload";

const CERT_THEMES = {
  gold: { name: "Royal Gold", primary: "#854d0e", accent: "#ca8a04", bg: "#fffdf5" },
  navy: { name: "Academic Navy", primary: "#0f2957", accent: "#1d4ed8", bg: "#ffffff" },
  emerald: { name: "Emerald Award", primary: "#064e3b", accent: "#059669", bg: "#f8fffc" },
  bw: { name: "Classic B&W", primary: "#111111", accent: "#333333", bg: "#ffffff" },
} as const;

type CertTheme = keyof typeof CERT_THEMES;

export function CertificateStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [theme, setTheme] = useState<CertTheme>("gold");
  const [orgName, setOrgName] = useState("आदर्श पब्लिक स्कूल, भवनाथपुर");
  const [title, setTitle] = useState("CERTIFICATE OF APPRECIATION");
  const [subtitle, setSubtitle] = useState("THIS CERTIFICATE IS PROUDLY PRESENTED TO");
  const [recipient, setRecipient] = useState("Rahul Kumar Mehta");
  const [body, setBody] = useState(
    "for outstanding performance and active participation in the Annual Academic & Cultural Programme 2026–27. We wish him/her great success in all future endeavours."
  );
  const [certNo, setCertNo] = useState("CERT-2026-001");
  const [dateStr, setDateStr] = useState("29 Dec 2026");
  const [leftSign, setLeftSign] = useState("Principal");
  const [rightSign, setRightSign] = useState("Director");
  const [logoUrl, setLogoUrl] = useState("");

  const c = CERT_THEMES[theme];

  const handleLogo = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setLogoUrl(r.result);
    r.readAsDataURL(file);
  };

  const renderCert = () => (
    <div
      className="a4-print-sheet font-hindi box-border flex flex-col"
      style={{ width: "297mm", height: "210mm", background: c.bg, padding: "8mm", color: c.primary }}
    >
      <div
        className="flex-1 flex flex-col justify-between relative"
        style={{ border: `3.5mm double ${c.primary}`, padding: "2.5mm" }}
      >
        <div
          className="flex-1 flex flex-col justify-between items-center text-center px-14 py-9"
          style={{ border: `0.6mm solid ${c.accent}` }}
        >
          <div className="w-full flex justify-between text-[10pt] font-semibold opacity-80">
            <span>Cert. No: {certNo}</span>
            <span>Date: {dateStr}</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="logo" style={{ height: "19mm", objectFit: "contain" }} />
            )}
            <div className="text-xl font-bold tracking-wide">{orgName}</div>
            <div
              className="text-4xl font-extrabold tracking-widest mt-1"
              style={{ color: c.accent }}
            >
              {title}
            </div>
            <div className="h-0.5 w-52 mt-1" style={{ background: c.accent }} />
            <div className="text-xs font-semibold tracking-[0.22em] text-slate-600 mt-2">
              {subtitle}
            </div>
          </div>

          <div className="my-2 w-full max-w-2xl">
            <div
              className="text-5xl font-bold italic pb-2 border-b-2 inline-block px-12"
              style={{ color: c.primary, borderColor: c.accent }}
            >
              {recipient}
            </div>
            <p className="text-base text-slate-700 leading-relaxed mt-5 max-w-2xl mx-auto">
              {body}
            </p>
          </div>

          <div className="w-full flex items-end justify-between px-10 pb-2">
            <div className="w-48 text-center">
              <div className="border-t border-slate-700 pt-1.5 font-bold text-sm">{leftSign}</div>
            </div>
            <div
              className="h-20 w-20 rounded-full flex items-center justify-center text-[9px] font-bold uppercase tracking-wider text-white"
              style={{ background: c.accent, border: `1.5mm double #fff` }}
            >
              Official Seal
            </div>
            <div className="w-48 text-center">
              <div className="border-t border-slate-700 pt-1.5 font-bold text-sm">{rightSign}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 landscape !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 297mm !important; height: 210mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Certificate Maker" subtitle="A4 Landscape (297 × 210 mm) Print-Ready Award Certificates" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div>
              <Label className="text-xs">Certificate Theme</Label>
              <Select className="h-9 text-xs mt-1" value={theme} onChange={(e) => setTheme(e.target.value as CertTheme)}>
                {(Object.keys(CERT_THEMES) as CertTheme[]).map((k) => (
                  <option key={k} value={k}>{CERT_THEMES[k].name}</option>
                ))}
              </Select>
            </div>
            <div><Label className="text-xs">Institute / Organization</Label><Input className="font-hindi h-8 text-xs mt-1" value={orgName} onChange={(e) => setOrgName(e.target.value)} /></div>
            <div><Label className="text-xs">Certificate Heading</Label><Input className="h-8 text-xs mt-1" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div><Label className="text-xs">Recipient Name</Label><Input className="font-hindi h-9 text-sm font-semibold mt-1" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></div>
            <div><Label className="text-xs">Subheading</Label><Input className="h-8 text-xs mt-1" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} /></div>
            <div><Label className="text-xs">Description</Label><Textarea rows={4} className="font-hindi text-xs mt-1" value={body} onChange={(e) => setBody(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Cert. No.</Label><Input className="h-8 text-xs mt-1" value={certNo} onChange={(e) => setCertNo(e.target.value)} /></div>
              <div><Label className="text-xs">Date</Label><Input className="h-8 text-xs mt-1" value={dateStr} onChange={(e) => setDateStr(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Left Signature</Label><Input className="h-8 text-xs mt-1" value={leftSign} onChange={(e) => setLeftSign(e.target.value)} /></div>
              <div><Label className="text-xs">Right Signature</Label><Input className="h-8 text-xs mt-1" value={rightSign} onChange={(e) => setRightSign(e.target.value)} /></div>
            </div>
            <div><Label className="text-xs">Logo (Optional)</Label><input type="file" accept="image/*" onChange={(e) => handleLogo(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: "calc(297mm * 0.65)", height: "calc(210mm * 0.65)", flexShrink: 0 }}>
              <div style={{ transform: "scale(0.65)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderCert()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderCert()}</div>
    </>
  );
}
