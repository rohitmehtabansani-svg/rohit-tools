"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

const THEMES = {
  blue: { name: "Royal Blue", primary: "#1e3a8a", accent: "#2563eb" },
  emerald: { name: "Forest Green", primary: "#065f46", accent: "#059669" },
  maroon: { name: "Crimson Maroon", primary: "#7f1d1d", accent: "#b91c1c" },
  slate: { name: "Corporate Dark", primary: "#0f172a", accent: "#334155" },
  saffron: { name: "Classic Saffron", primary: "#9a3412", accent: "#ea580c" },
} as const;

type ThemeKey = keyof typeof THEMES;
type Orientation = "portrait" | "landscape";
type SideView = "front" | "back";

interface IdPerson {
  name: string;
  role: string;
  idNo: string;
  father: string;
  dob: string;
  blood: string;
  phone: string;
  address: string;
}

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
  const [emergencyContact, setEmergencyContact] = useState("98XXXXXX02");
  const [backRules, setBackRules] = useState(
    "1. This card is the property of the institution.\n2. Student/Staff must carry this card daily.\n3. Loss must be reported immediately to office.\n4. Non-transferable identity card."
  );
  const [batchMode, setBatchMode] = useState(false);
  const [batchCsv, setBatchCsv] = useState(
    "राहुल कुमार, Class 10-A, ID-001, श्री मोहन राम, 15/08/2010, B+, 9800000001, बनसानी\nप्रिया कुमारी, Class 10-A, ID-002, श्री रमेश साव, 12/05/2011, O+, 9800000002, झगराखांड"
  );
  const [photoUrl, setPhotoUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [signUrl, setSignUrl] = useState("");
  const [theme, setTheme] = useState<ThemeKey>("blue");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [side, setSide] = useState<SideView>("front");
  const [copies, setCopies] = useState<1 | 4 | 8>(8);
  const [showQr, setShowQr] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    if (!showQr) return;
    const text = `${orgName}\nName: ${personName}\nID: ${idNumber}\nPhone: ${phone}`;
    QRCode.toDataURL(text, { width: 120, margin: 1 }).then(setQrDataUrl).catch(() => {});
  }, [orgName, personName, idNumber, phone, showQr]);

  const handleUpload = (setter: (v: string) => void, file: File | null) => {
    if (!file) return;
    const check = validateImageUpload(file);
    if (!check.valid) return toast.error(check.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setter(r.result);
    r.readAsDataURL(file);
  };

  const peopleList = useMemo<IdPerson[]>(() => {
    if (!batchMode) {
      return Array.from({ length: copies }).map(() => ({
        name: personName,
        role: roleOrClass,
        idNo: idNumber,
        father: fatherName,
        dob,
        blood: bloodGroup,
        phone,
        address,
      }));
    }
    const rows = batchCsv
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 10)
      .map((line) => {
        const cols = line.split(",").map((x) => x.trim());
        return {
          name: cols[0] || "Name",
          role: cols[1] || "",
          idNo: cols[2] || "",
          father: cols[3] || "",
          dob: cols[4] || "",
          blood: cols[5] || "",
          phone: cols[6] || "",
          address: cols[7] || "",
        };
      });
    return rows.length > 0 ? rows : [{ name: personName, role: roleOrClass, idNo: idNumber, father: fatherName, dob, blood: bloodGroup, phone, address }];
  }, [batchMode, batchCsv, copies, personName, roleOrClass, idNumber, fatherName, dob, bloodGroup, phone, address]);

  const c = THEMES[theme];
  const cardW = orientation === "portrait" ? "54mm" : "85.6mm";
  const cardH = orientation === "portrait" ? "85.6mm" : "54mm";

  const renderFront = (p: IdPerson) => (
    <div
      className="font-hindi bg-white overflow-hidden relative flex flex-col justify-between box-border"
      style={{ width: cardW, height: cardH, border: `0.5mm solid ${c.primary}`, borderRadius: "2.5mm" }}
    >
      <div className="flex items-center gap-1.5 text-white shrink-0" style={{ background: c.primary, padding: orientation === "portrait" ? "2.4mm 2mm" : "1.8mm 2.6mm" }}>
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="logo" className="h-6 w-6 rounded-full bg-white object-contain p-0.5 shrink-0" />
        ) : (
          <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-[8px] font-bold shrink-0">ID</div>
        )}
        <div className="min-w-0 leading-tight flex-1 text-center">
          <div className="font-bold truncate" style={{ fontSize: orientation === "portrait" ? "7.8pt" : "9pt" }}>{orgName}</div>
          <div className="opacity-90 truncate" style={{ fontSize: "5.8pt" }}>{orgSub}</div>
        </div>
      </div>

      {orientation === "portrait" ? (
        <div className="flex-1 flex flex-col items-center px-2 py-1.5 text-center justify-between min-h-0">
          <div className="overflow-hidden bg-slate-100 shrink-0" style={{ width: "20mm", height: "23mm", border: `0.4mm solid ${c.accent}`, borderRadius: "1.5mm" }}>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt={p.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[7px] text-slate-400">Photo</div>
            )}
          </div>
          <div className="w-full">
            <div className="font-bold text-slate-900 truncate" style={{ fontSize: "9.2pt" }}>{p.name}</div>
            <div className="font-semibold truncate" style={{ fontSize: "6.4pt", color: c.accent }}>{p.role}</div>
          </div>
          <div className="w-full text-left space-y-0.5 text-slate-800" style={{ fontSize: "5.9pt", lineHeight: 1.25 }}>
            <div><strong>ID:</strong> {p.idNo} {p.blood ? `| Blood: ${p.blood}` : ""}</div>
            <div className="truncate"><strong>F/Name:</strong> {p.father}</div>
            <div><strong>DOB:</strong> {p.dob}</div>
            <div><strong>Ph:</strong> {p.phone}</div>
            <div className="truncate"><strong>Add:</strong> {p.address}</div>
          </div>
          <div className="w-full flex items-center justify-between pt-0.5 border-t border-slate-200">
            {showQr && qrDataUrl && !batchMode ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="QR" style={{ width: "8.5mm", height: "8.5mm" }} />
            ) : (
              <span style={{ fontSize: "4.8pt" }}>Valid: {validTill}</span>
            )}
            <div className="text-right flex flex-col items-end" style={{ fontSize: "5pt" }}>
              {signUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={signUrl} alt="sign" style={{ height: "5mm", objectFit: "contain" }} />
              )}
              <div className="font-bold" style={{ color: c.primary }}>Auth. Signatory</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center gap-2.5 px-2.5 py-2 min-h-0">
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="overflow-hidden bg-slate-100" style={{ width: "18mm", height: "22mm", border: `0.4mm solid ${c.accent}`, borderRadius: "1.5mm" }}>
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl} alt={p.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[7px] text-slate-400">Photo</div>
              )}
            </div>
            <div className="font-bold" style={{ fontSize: "5.2pt", color: c.primary }}>{p.idNo}</div>
          </div>
          <div className="flex-1 min-w-0 text-left space-y-0.5 text-slate-800" style={{ fontSize: "6.3pt", lineHeight: 1.3 }}>
            <div className="font-bold text-slate-900 truncate" style={{ fontSize: "9.5pt" }}>{p.name}</div>
            <div className="font-semibold truncate" style={{ color: c.accent, fontSize: "6.6pt" }}>{p.role}</div>
            <div className="truncate"><strong>Father:</strong> {p.father}</div>
            <div><strong>DOB:</strong> {p.dob} &nbsp;<strong>Blood:</strong> {p.blood}</div>
            <div><strong>Mob:</strong> {p.phone}</div>
            <div className="truncate"><strong>Add:</strong> {p.address}</div>
          </div>
          {showQr && qrDataUrl && !batchMode && (
            <div className="shrink-0 flex flex-col items-center gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="QR" style={{ width: "12.5mm", height: "12.5mm" }} />
              <span style={{ fontSize: "4.6pt" }} className="text-slate-500">Valid: {validTill}</span>
            </div>
          )}
        </div>
      )}

      <div className="shrink-0 text-white text-center font-semibold" style={{ background: c.accent, fontSize: "4.8pt", padding: "0.7mm 1mm" }}>
        If found, please return to {orgName} • {phone}
      </div>
    </div>
  );

  const renderBack = () => (
    <div
      className="font-hindi bg-white overflow-hidden relative flex flex-col justify-between box-border p-3 text-center"
      style={{ width: cardW, height: cardH, border: `0.5mm solid ${c.primary}`, borderRadius: "2.5mm" }}
    >
      <div>
        <div className="font-bold" style={{ color: c.primary, fontSize: "8.2pt" }}>{orgName}</div>
        <div className="text-slate-500 border-b border-slate-200 pb-1 mt-0.5" style={{ fontSize: "5.5pt" }}>TERMS & INSTRUCTIONS</div>
      </div>
      <div className="text-left whitespace-pre-line text-slate-700 leading-relaxed my-1" style={{ fontSize: "5.6pt" }}>
        {backRules}
      </div>
      <div className="rounded p-1.5" style={{ background: `${c.primary}12`, fontSize: "5.8pt" }}>
        <div className="font-bold" style={{ color: c.primary }}>Emergency Contact</div>
        <div className="font-semibold text-slate-900">{emergencyContact}</div>
        <div className="text-[4.8pt] text-slate-600 mt-0.5">Valid Till: {validTill}</div>
      </div>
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
          title="ID Card Maker Pro"
          subtitle="Front/Back • Batch CSV Multi-Student • Signature & QR • CR80 A4"
          isAuthenticated={isAuthenticated}
          onPrint={() => window.print()}
        />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[390px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => setSide("front")} className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${side === "front" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200"}`}>Front Side</button>
              <button type="button" onClick={() => setSide("back")} className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${side === "back" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200"}`}>Back Side</button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Select className="h-8 text-xs" value={orientation} onChange={(e) => setOrientation(e.target.value as Orientation)}>
                <option value="portrait">Portrait (खड़ा)</option>
                <option value="landscape">Landscape (आड़ा)</option>
              </Select>
              <Select className="h-8 text-xs" value={String(copies)} onChange={(e) => setCopies(Number(e.target.value) as 1 | 4 | 8)} disabled={batchMode}>
                <option value="1">1 Card / A4</option>
                <option value="4">4 Cards / A4</option>
                <option value="8">8 Cards / A4</option>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Color Theme</span>
              <div className="flex gap-1.5">
                {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
                  <button key={k} type="button" onClick={() => setTheme(k)} className={`h-6 w-6 rounded-full border-2 cursor-pointer ${theme === k ? "border-blue-500 scale-110" : "border-slate-200"}`} style={{ background: THEMES[k].primary }} />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-800">Batch Mode (CSV Multi-Student)</span>
              <Switch checked={batchMode} onCheckedChange={setBatchMode} />
            </div>

            {batchMode ? (
              <div className="space-y-1">
                <Label className="text-[10.5px] text-slate-500">Format: Name, Class, ID, Father, DOB, Blood, Phone, Address</Label>
                <Textarea rows={5} className="font-hindi text-[11px]" value={batchCsv} onChange={(e) => setBatchCsv(e.target.value)} />
              </div>
            ) : (
              <div className="space-y-2">
                <div><Label className="text-xs">Full Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={personName} onChange={(e) => setPersonName(e.target.value)} /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Class / Role</Label><Input className="h-8 text-xs mt-0.5" value={roleOrClass} onChange={(e) => setRoleOrClass(e.target.value)} /></div>
                  <div><Label className="text-xs">ID No.</Label><Input className="h-8 text-xs mt-0.5" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} /></div>
                </div>
                <div><Label className="text-xs">Father&apos;s Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={fatherName} onChange={(e) => setFatherName(e.target.value)} /></div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div><Label className="text-[11px]">DOB</Label><Input className="h-8 text-[11px]" value={dob} onChange={(e) => setDob(e.target.value)} /></div>
                  <div><Label className="text-[11px]">Blood</Label><Input className="h-8 text-[11px]" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} /></div>
                  <div><Label className="text-[11px]">Phone</Label><Input className="h-8 text-[11px]" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                </div>
                <div><Label className="text-xs">Address</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div><Label className="text-xs">School / Company Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={orgName} onChange={(e) => setOrgName(e.target.value)} /></div>
              <div><Label className="text-xs">Subtitle</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={orgSub} onChange={(e) => setOrgSub(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-[11px]">Valid Till</Label><Input className="h-8 text-xs" value={validTill} onChange={(e) => setValidTill(e.target.value)} /></div>
                <div><Label className="text-[11px]">Emergency Ph.</Label><Input className="h-8 text-xs" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} /></div>
              </div>
              {side === "back" && (
                <div><Label className="text-xs">Back Side Rules</Label><Textarea rows={3} className="text-xs mt-0.5" value={backRules} onChange={(e) => setBackRules(e.target.value)} /></div>
              )}
              <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10px]">
                <label className="border border-dashed rounded p-1.5 text-center cursor-pointer hover:bg-slate-50">Photo<input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(setPhotoUrl, e.target.files?.[0] ?? null)} /></label>
                <label className="border border-dashed rounded p-1.5 text-center cursor-pointer hover:bg-slate-50">Logo<input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(setLogoUrl, e.target.files?.[0] ?? null)} /></label>
                <label className="border border-dashed rounded p-1.5 text-center cursor-pointer hover:bg-slate-50">Sign<input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(setSignUrl, e.target.files?.[0] ?? null)} /></label>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-700">Auto QR Code</span>
                <Switch checked={showQr} onCheckedChange={setShowQr} />
              </div>
            </div>
          </aside>

          <main className="p-6 flex flex-col items-center gap-6 overflow-auto">
            <p className="text-xs font-semibold text-slate-600">
              {side === "front" ? "Front Side" : "Back Side"} Live Preview ({cardW} × {cardH}) • Prints{" "}
              <strong>{peopleList.length} Card{peopleList.length > 1 ? "s" : ""}</strong> on A4
            </p>
            <div className="inline-block shadow-xl rounded-lg" style={{ transform: "scale(1.55)", transformOrigin: "top center", marginBottom: "55mm" }}>
              {side === "front" ? renderFront(peopleList[0]) : renderBack()}
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">
        <div className="a4-print-sheet bg-white box-border flex flex-wrap content-start justify-center" style={{ width: "210mm", height: "297mm", padding: "10mm 8mm", gap: "6mm" }}>
          {peopleList.map((person, idx) => (
            <div key={idx} style={{ padding: "1mm", border: "0.25mm dashed #cbd5e1" }}>
              {side === "front" ? renderFront(person) : renderBack()}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
