"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

const CERT_THEMES = {
  gold: { name: "Royal Gold", primary: "#854d0e", accent: "#ca8a04", bg: "#fffdf5" },
  navy: { name: "Academic Navy", primary: "#0f2957", accent: "#1d4ed8", bg: "#ffffff" },
  emerald: { name: "Emerald Award", primary: "#064e3b", accent: "#059669", bg: "#f8fffc" },
  purple: { name: "Purple Gala", primary: "#4c1d95", accent: "#7c3aed", bg: "#faf7ff" },
  bw: { name: "Classic B&W", primary: "#111111", accent: "#333333", bg: "#ffffff" },
} as const;

type CertTheme = keyof typeof CERT_THEMES;

export function CertificateStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [theme, setTheme] = useState<CertTheme>("gold");
  const [orientation, setOrientation] = useState<"landscape" | "portrait">("landscape");
  const [orgName, setOrgName] = useState("आदर्श पब्लिक स्कूल, भवनाथपुर");
  const [orgTag, setOrgTag] = useState("Recognised Educational Institution");
  const [title, setTitle] = useState("CERTIFICATE OF APPRECIATION");
  const [subtitle, setSubtitle] = useState("THIS CERTIFICATE IS PROUDLY PRESENTED TO");
  const [recipient, setRecipient] = useState("Rahul Kumar Mehta");
  const [body, setBody] = useState(
    "for outstanding performance and active participation in the Annual Academic & Cultural Programme 2026–27. We wish him/her great success in all future endeavours."
  );
  const [certNo, setCertNo] = useState("CERT-2026-001");
  const [dateStr, setDateStr] = useState("29 Dec 2026");
  const [sealText, setSealText] = useState("OFFICIAL SEAL");
  const [leftSign, setLeftSign] = useState("Principal");
  const [rightSign, setRightSign] = useState("Director");
  const [logoUrl, setLogoUrl] = useState("");
  const [leftSignImg, setLeftSignImg] = useState("");
  const [rightSignImg, setRightSignImg] = useState("");
  const [showQr, setShowQr] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (!showQr) return;
    const text = `VERIFIED CERTIFICATE\nNo: ${certNo}\nName: ${recipient}\nOrg: ${orgName}\nDate: ${dateStr}`;
    QRCode.toDataURL(text, { width: 120, margin: 1 }).then(setQrUrl).catch(() => {});
  }, [certNo, recipient, orgName, dateStr, showQr]);

  const handleUpload = (setter: (v: string) => void, file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setter(r.result);
    r.readAsDataURL(file);
  };

  const c = CERT_THEMES[theme];
  const isLand = orientation === "landscape";
  const wMm = isLand ? "297mm" : "210mm";
  const hMm = isLand ? "210mm" : "297mm";

  const renderCert = () => (
    <div
      className="a4-print-sheet font-hindi box-border flex flex-col"
      style={{ width: wMm, height: hMm, background: c.bg, padding: "8mm", color: c.primary }}
    >
      <div className="flex-1 flex flex-col justify-between relative" style={{ border: `3.5mm double ${c.primary}`, padding: "2.5mm" }}>
        <div
          className="flex-1 flex flex-col justify-between items-center text-center relative overflow-hidden"
          style={{ border: `0.6mm solid ${c.accent}`, padding: isLand ? "8mm 14mm" : "14mm 12mm" }}
        >
          {showWatermark && logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt=""
              style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "95mm", opacity: 0.08, pointerEvents: "none" }}
            />
          )}

          <div className="w-full flex justify-between text-[10pt] font-semibold opacity-80 relative z-10">
            <span>Cert. No: {certNo}</span>
            <span>Date: {dateStr}</span>
          </div>

          <div className="flex flex-col items-center gap-1.5 relative z-10">
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="logo" style={{ height: "18mm", objectFit: "contain" }} />
            )}
            <div className="text-xl font-bold tracking-wide">{orgName}</div>
            {orgTag && <div className="text-[10px] uppercase tracking-widest text-slate-500">{orgTag}</div>}
            <div className={`${isLand ? "text-4xl" : "text-3xl"} font-extrabold tracking-widest mt-1`} style={{ color: c.accent }}>
              {title}
            </div>
            <div className="h-0.5 w-52 mt-1" style={{ background: c.accent }} />
            <div className="text-xs font-semibold tracking-[0.2em] text-slate-600 mt-1.5">{subtitle}</div>
          </div>

          <div className="my-2 w-full max-w-2xl relative z-10">
            <div className={`${isLand ? "text-5xl" : "text-4xl"} font-bold italic pb-2 border-b-2 inline-block px-10`} style={{ color: c.primary, borderColor: c.accent }}>
              {recipient}
            </div>
            <p className="text-base text-slate-700 leading-relaxed mt-5 max-w-2xl mx-auto">{body}</p>
          </div>

          <div className="w-full flex items-end justify-between px-4 pb-1 relative z-10">
            <div className="w-40 flex flex-col items-center">
              {leftSignImg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={leftSignImg} alt="sign" style={{ height: "12mm", objectFit: "contain" }} />
              )}
              <div className="w-full border-t border-slate-700 pt-1.5 font-bold text-sm">{leftSign}</div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-20 w-20 rounded-full flex items-center justify-center text-[8.5px] font-bold uppercase tracking-wider text-white p-2 text-center" style={{ background: c.accent, border: "1.5mm double #fff" }}>
                {sealText}
              </div>
              {showQr && qrUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrUrl} alt="QR" style={{ width: "18mm", height: "18mm", background: "#fff", padding: "0.8mm", border: `0.3mm solid ${c.accent}` }} />
              )}
            </div>

            <div className="w-40 flex flex-col items-center">
              {rightSignImg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={rightSignImg} alt="sign" style={{ height: "12mm", objectFit: "contain" }} />
              )}
              <div className="w-full border-t border-slate-700 pt-1.5 font-bold text-sm">{rightSign}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 ${orientation} !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: ${wMm} !important; height: ${hMm} !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Certificate Maker Pro" subtitle="Portrait/Landscape • QR Verify • Custom Seal & Signatures" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-2.5 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-2">
              <Select className="h-8 text-xs" value={theme} onChange={(e) => setTheme(e.target.value as CertTheme)}>
                {(Object.keys(CERT_THEMES) as CertTheme[]).map((k) => <option key={k} value={k}>{CERT_THEMES[k].name}</option>)}
              </Select>
              <Select className="h-8 text-xs" value={orientation} onChange={(e) => setOrientation(e.target.value as "landscape" | "portrait")}>
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
              </Select>
            </div>
            <div><Label className="text-xs">Institute Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={orgName} onChange={(e) => setOrgName(e.target.value)} /></div>
            <div><Label className="text-xs">Subtitle / Reg. Line</Label><Input className="h-8 text-xs mt-0.5" value={orgTag} onChange={(e) => setOrgTag(e.target.value)} /></div>
            <div><Label className="text-xs">Certificate Title</Label><Input className="h-8 text-xs mt-0.5" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div><Label className="text-xs">Recipient Name</Label><Input className="font-hindi h-9 text-sm font-semibold mt-0.5" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></div>
            <div><Label className="text-xs">Presented Text</Label><Input className="h-8 text-xs mt-0.5" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} /></div>
            <div><Label className="text-xs">Description</Label><Textarea rows={3} className="font-hindi text-xs mt-0.5" value={body} onChange={(e) => setBody(e.target.value)} /></div>
            <div className="grid grid-cols-3 gap-1.5">
              <div><Label className="text-[11px]">Cert No.</Label><Input className="h-8 text-xs" value={certNo} onChange={(e) => setCertNo(e.target.value)} /></div>
              <div><Label className="text-[11px]">Date</Label><Input className="h-8 text-xs" value={dateStr} onChange={(e) => setDateStr(e.target.value)} /></div>
              <div><Label className="text-[11px]">Seal Text</Label><Input className="h-8 text-xs" value={sealText} onChange={(e) => setSealText(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-[11px]">Left Sign Label</Label><Input className="h-8 text-xs" value={leftSign} onChange={(e) => setLeftSign(e.target.value)} /></div>
              <div><Label className="text-[11px]">Right Sign Label</Label><Input className="h-8 text-xs" value={rightSign} onChange={(e) => setRightSign(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <label className="border border-dashed rounded p-1.5 text-center cursor-pointer hover:bg-slate-50">Logo<input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(setLogoUrl, e.target.files?.[0] ?? null)} /></label>
              <label className="border border-dashed rounded p-1.5 text-center cursor-pointer hover:bg-slate-50">Left Sign<input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(setLeftSignImg, e.target.files?.[0] ?? null)} /></label>
              <label className="border border-dashed rounded p-1.5 text-center cursor-pointer hover:bg-slate-50">Right Sign<input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(setRightSignImg, e.target.files?.[0] ?? null)} /></label>
            </div>
            <div className="flex items-center justify-between pt-1"><span className="text-xs text-slate-700">QR Verification Code</span><Switch checked={showQr} onCheckedChange={setShowQr} /></div>
            <div className="flex items-center justify-between"><span className="text-xs text-slate-700">Center Logo Watermark</span><Switch checked={showWatermark} onCheckedChange={setShowWatermark} /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: `calc(${wMm} * 0.62)`, height: `calc(${hMm} * 0.62)`, flexShrink: 0 }}>
              <div style={{ transform: "scale(0.62)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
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
