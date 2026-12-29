"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

const THEMES = {
  blue: { name: "Royal Blue", primary: "#1e3a8a", accent: "#2563eb" },
  emerald: { name: "Forest Green", primary: "#065f46", accent: "#059669" },
  maroon: { name: "Crimson Maroon", primary: "#7f1d1d", accent: "#b91c1c" },
  slate: { name: "Corporate Dark", primary: "#0f172a", accent: "#334155" },
} as const;

type ThemeKey = keyof typeof THEMES;
type Orientation = "portrait" | "landscape";

export function IdCardStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [orgName, setOrgName] = useState("आदर्श पब्लिक स्कूल");
  const [orgSub, setOrgSub] = useState("भवनाथपुर • पहचान पत्र");
  const [personName, setPersonName] = useState("राहुल कुमार");
  const [roleOrClass, setRoleOrClass] = useState("Class: 10th • Sec: A");
  const [idNumber, setIdNumber] = useState("ID-2026-001");
  const [fatherName, setFatherName] = useState("श्री [पिता का नाम]");
  const [dob, setDob] = useState("15/08/2010");
  const [bloodGroup, setBloodGroup] = useState("B+");
  const [phone, setPhone] = useState("98XXXXXX01");
  const [address, setAddress] = useState("ग्राम–बनसानी, पो०–झगराखांड");
  const [validTill, setValidTill] = useState("31/03/2027");
  const [photoUrl, setPhotoUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [theme, setTheme] = useState<ThemeKey>("blue");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [copies, setCopies] = useState<1 | 4 | 8>(8);
  const [showQr, setShowQr] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    if (!showQr) return;
    const text = `${orgName}\nName: ${personName}\nID: ${idNumber}\nPhone: ${phone}`;
    QRCode.toDataURL(text, { width: 120, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [orgName, personName, idNumber, phone, showQr]);

  const handleUpload = (setter: (v: string) => void, file: File | null) => {
    if (!file) return;
    const check = validateImageUpload(file);
    if (!check.valid) {
      toast.error(check.error ?? "Invalid file");
      return;
    }
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setter(r.result);
    r.readAsDataURL(file);
  };

  const c = THEMES[theme];
  const cardW = orientation === "portrait" ? "54mm" : "85.6mm";
  const cardH = orientation === "portrait" ? "85.6mm" : "54mm";

  const renderCard = () => (
    <div
      className="font-hindi bg-white overflow-hidden relative flex flex-col justify-between box-border"
      style={{
        width: cardW,
        height: cardH,
        border: `0.5mm solid ${c.primary}`,
        borderRadius: "2.5mm",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-1.5 text-white shrink-0"
        style={{ background: c.primary, padding: orientation === "portrait" ? "2.4mm 2mm" : "1.8mm 2.6mm" }}
      >
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="logo" className="h-6 w-6 rounded-full bg-white object-contain p-0.5 shrink-0" />
        ) : (
          <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-[9px] font-bold shrink-0">
            ID
          </div>
        )}
        <div className="min-w-0 leading-tight flex-1 text-center">
          <div className="font-bold truncate" style={{ fontSize: orientation === "portrait" ? "7.8pt" : "9pt" }}>
            {orgName}
          </div>
          <div className="opacity-90 truncate" style={{ fontSize: "5.8pt" }}>
            {orgSub}
          </div>
        </div>
      </div>

      {/* Body */}
      {orientation === "portrait" ? (
        <div className="flex-1 flex flex-col items-center px-2 py-1.5 text-center justify-between min-h-0">
          <div
            className="overflow-hidden bg-slate-100 shrink-0"
            style={{ width: "20mm", height: "23mm", border: `0.4mm solid ${c.accent}`, borderRadius: "1.5mm" }}
          >
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt={personName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[7px] text-slate-400">Photo</div>
            )}
          </div>
          <div className="w-full">
            <div className="font-bold text-slate-900 truncate" style={{ fontSize: "9.2pt" }}>{personName}</div>
            <div className="font-semibold truncate" style={{ fontSize: "6.4pt", color: c.accent }}>{roleOrClass}</div>
          </div>
          <div className="w-full text-left space-y-0.5 text-slate-800" style={{ fontSize: "5.9pt", lineHeight: 1.25 }}>
            <div><strong>ID:</strong> {idNumber} {bloodGroup ? `| Blood: ${bloodGroup}` : ""}</div>
            <div className="truncate"><strong>F/Name:</strong> {fatherName}</div>
            <div><strong>DOB:</strong> {dob}</div>
            <div><strong>Ph:</strong> {phone}</div>
            <div className="truncate"><strong>Add:</strong> {address}</div>
          </div>
          <div className="w-full flex items-center justify-between pt-0.5 border-t border-slate-200">
            {showQr && qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="QR" style={{ width: "9mm", height: "9mm" }} />
            ) : (
              <span style={{ fontSize: "5pt" }}>Valid: {validTill}</span>
            )}
            <div className="text-right" style={{ fontSize: "5pt" }}>
              <div className="font-bold" style={{ color: c.primary }}>Valid Till: {validTill}</div>
              <div className="text-slate-500 mt-1">Auth. Signatory</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center gap-2.5 px-2.5 py-2 min-h-0">
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div
              className="overflow-hidden bg-slate-100"
              style={{ width: "18mm", height: "22mm", border: `0.4mm solid ${c.accent}`, borderRadius: "1.5mm" }}
            >
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl} alt={personName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[7px] text-slate-400">Photo</div>
              )}
            </div>
            <div className="font-bold" style={{ fontSize: "5.2pt", color: c.primary }}>{idNumber}</div>
          </div>
          <div className="flex-1 min-w-0 text-left space-y-0.5 text-slate-800" style={{ fontSize: "6.3pt", lineHeight: 1.3 }}>
            <div className="font-bold text-slate-900 truncate" style={{ fontSize: "9.5pt" }}>{personName}</div>
            <div className="font-semibold truncate" style={{ color: c.accent, fontSize: "6.6pt" }}>{roleOrClass}</div>
            <div className="truncate"><strong>Father:</strong> {fatherName}</div>
            <div><strong>DOB:</strong> {dob} &nbsp;<strong>Blood:</strong> {bloodGroup}</div>
            <div><strong>Mob:</strong> {phone}</div>
            <div className="truncate"><strong>Add:</strong> {address}</div>
          </div>
          {showQr && qrDataUrl && (
            <div className="shrink-0 flex flex-col items-center gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="QR" style={{ width: "13mm", height: "13mm" }} />
              <span style={{ fontSize: "4.6pt" }} className="text-slate-500">Valid: {validTill}</span>
            </div>
          )}
        </div>
      )}

      {/* Footer Strip */}
      <div className="shrink-0 text-white text-center font-semibold" style={{ background: c.accent, fontSize: "5pt", padding: "0.7mm 1mm" }}>
        If found, please return to {orgName} • {phone}
      </div>
    </div>
  );

  const renderSheet = () => (
    <div
      className="a4-print-sheet bg-white box-border flex flex-wrap content-start justify-center"
      style={{ width: "210mm", height: "297mm", padding: "10mm 8mm", gap: "6mm" }}
    >
      {Array.from({ length: copies }).map((_, idx) => (
        <div key={idx} style={{ padding: "1mm", border: "0.25mm dashed #cbd5e1" }}>
          {renderCard()}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 portrait !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 210mm !important; height: 297mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader
          title="ID Card Maker"
          subtitle="CR80 Standard Size (85.6 × 54 mm) • A4 Sheet Print"
          isAuthenticated={isAuthenticated}
          onPrint={() => window.print()}
        />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Card Orientation</Label>
                <Select className="h-9 text-xs" value={orientation} onChange={(e) => setOrientation(e.target.value as Orientation)}>
                  <option value="portrait">Portrait (खड़ा)</option>
                  <option value="landscape">Landscape (आड़ा)</option>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Cards per A4</Label>
                <Select className="h-9 text-xs" value={String(copies)} onChange={(e) => setCopies(Number(e.target.value) as 1 | 4 | 8)}>
                  <option value="1">1 Card</option>
                  <option value="4">4 Cards</option>
                  <option value="8">8 Cards</option>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Color Theme</span>
              <div className="flex gap-1.5">
                {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTheme(k)}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer ${theme === k ? "border-blue-500 scale-110" : "border-slate-200"}`}
                    style={{ background: THEMES[k].primary }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div><Label className="text-xs">School / Company Name</Label><Input className="font-hindi h-8 text-xs mt-1" value={orgName} onChange={(e) => setOrgName(e.target.value)} /></div>
              <div><Label className="text-xs">Subtitle / Address Line</Label><Input className="font-hindi h-8 text-xs mt-1" value={orgSub} onChange={(e) => setOrgSub(e.target.value)} /></div>
              <div><Label className="text-xs">Full Name</Label><Input className="font-hindi h-8 text-xs mt-1" value={personName} onChange={(e) => setPersonName(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Class / Designation</Label><Input className="h-8 text-xs mt-1" value={roleOrClass} onChange={(e) => setRoleOrClass(e.target.value)} /></div>
                <div><Label className="text-xs">ID Number</Label><Input className="h-8 text-xs mt-1" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} /></div>
              </div>
              <div><Label className="text-xs">Father&apos;s Name</Label><Input className="font-hindi h-8 text-xs mt-1" value={fatherName} onChange={(e) => setFatherName(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">DOB</Label><Input className="h-8 text-xs mt-1" value={dob} onChange={(e) => setDob(e.target.value)} /></div>
                <div><Label className="text-xs">Blood Group</Label><Input className="h-8 text-xs mt-1" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Mobile</Label><Input className="h-8 text-xs mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                <div><Label className="text-xs">Valid Till</Label><Input className="h-8 text-xs mt-1" value={validTill} onChange={(e) => setValidTill(e.target.value)} /></div>
              </div>
              <div><Label className="text-xs">Address</Label><Input className="font-hindi h-8 text-xs mt-1" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <Label className="text-xs">Photo</Label>
                  <input type="file" accept="image/*" onChange={(e) => handleUpload(setPhotoUrl, e.target.files?.[0] ?? null)} className="block w-full text-[10px] mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Logo</Label>
                  <input type="file" accept="image/*" onChange={(e) => handleUpload(setLogoUrl, e.target.files?.[0] ?? null)} className="block w-full text-[10px] mt-1" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-700">Show Auto QR Code</span>
                <Switch checked={showQr} onCheckedChange={setShowQr} />
              </div>
            </div>
          </aside>

          <main className="p-6 flex flex-col items-center gap-6 overflow-auto">
            <div className="text-center space-y-2">
              <p className="text-xs font-semibold text-slate-600">Single Card Live Preview ({cardW} × {cardH})</p>
              <div className="inline-block shadow-xl rounded-lg" style={{ transform: "scale(1.55)", transformOrigin: "top center", marginBottom: "55mm" }}>
                {renderCard()}
              </div>
            </div>
            <div className="text-xs text-slate-500">
              A4 Print Sheet Preview: <strong>{copies} ID Card{copies > 1 ? "s" : ""}</strong> with dashed cutting lines (Scale: 100%, Margins: None)
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderSheet()}</div>
    </>
  );
}
