"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { validateImageUpload } from "@/lib/security/upload";

const BIO_THEMES = {
  maroon: { name: "Royal Maroon & Gold", primary: "#7f1d1d", accent: "#b45309", bg: "#fffaf5" },
  saffron: { name: "Traditional Saffron", primary: "#9a3412", accent: "#d97706", bg: "#fffdf5" },
  navy: { name: "Elegant Navy", primary: "#1e3a8a", accent: "#2563eb", bg: "#ffffff" },
  bw: { name: "Classic B&W", primary: "#111111", accent: "#333333", bg: "#ffffff" },
} as const;

type BioTheme = keyof typeof BIO_THEMES;

export function MarriageBiodataStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [theme, setTheme] = useState<BioTheme>("maroon");
  const [mantra, setMantra] = useState("॥ श्री गणेशाय नमः ॥");
  const [heading, setHeading] = useState("विवाह बायोडाटा (BIO-DATA)");
  const [photoUrl, setPhotoUrl] = useState("");
  const [personal, setPersonal] = useState(
    "नाम: [पूरा नाम]\nजन्म तिथि: [DD/MM/YYYY]\nजन्म समय / स्थान: [समय, जिला]\nऊँचाई: 5 फीट 7 इंच\nरंग / गोत्र: सामान्य / [गोत्र]\nधर्म / जाति: हिन्दू / [जाति]\nशिक्षा: स्नातक (B.A. / B.Sc.)\nव्यवसाय / नौकरी: [विवरण]\nवार्षिक आय: [वार्षिक आय]"
  );
  const [family, setFamily] = useState(
    "पिता का नाम: श्री [पिता का नाम]\nपिता का व्यवसाय: [व्यवसाय]\nमाता का नाम: श्रीमती [माता का नाम]\nभाई: [विवरण]\nबहन: [विवरण]\nनाना का नाम / पता: [विवरण]"
  );
  const [contact, setContact] = useState(
    "पता: ग्राम–[गांव], पोस्ट–[पोस्ट], जिला–[जिला]\nमोबाइल नंबर: 98XXXXXX01, 97XXXXXX02"
  );

  const handlePhoto = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setPhotoUrl(r.result);
    r.readAsDataURL(file);
  };

  const c = BIO_THEMES[theme];

  const renderBiodata = () => (
    <div
      className="a4-print-sheet font-hindi box-border flex flex-col"
      style={{ width: "210mm", height: "297mm", background: c.bg, padding: "8mm", color: "#0f172a" }}
    >
      <div className="flex-1 flex flex-col" style={{ border: `3mm double ${c.primary}`, padding: "2mm" }}>
        <div className="flex-1 flex flex-col justify-between px-10 py-8" style={{ border: `0.5mm solid ${c.accent}` }}>
          <div className="text-center border-b-2 pb-4" style={{ borderColor: `${c.accent}55` }}>
            <div className="text-sm font-bold" style={{ color: c.accent }}>{mantra}</div>
            <h1 className="text-3xl font-extrabold mt-1" style={{ color: c.primary }}>{heading}</h1>
          </div>

          <div className="flex items-start justify-between gap-6 my-4">
            <div className="flex-1">
              <h2 className="text-base font-bold underline underline-offset-4 mb-2" style={{ color: c.primary }}>
                व्यक्तिगत विवरण (Personal Details)
              </h2>
              <div className="text-sm whitespace-pre-line leading-[1.9]">{personal}</div>
            </div>
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt="Candidate"
                style={{ width: "42mm", height: "54mm", objectFit: "cover", border: `1mm solid ${c.primary}`, padding: "1mm", background: "#fff" }}
                className="shrink-0"
              />
            )}
          </div>

          <div className="my-3">
            <h2 className="text-base font-bold underline underline-offset-4 mb-2" style={{ color: c.primary }}>
              पारिवारिक विवरण (Family Details)
            </h2>
            <div className="text-sm whitespace-pre-line leading-[1.9]">{family}</div>
          </div>

          <div className="pt-4 border-t-2" style={{ borderColor: `${c.accent}55` }}>
            <h2 className="text-base font-bold underline underline-offset-4 mb-2" style={{ color: c.primary }}>
              संपर्क सूत्र (Contact Details)
            </h2>
            <div className="text-sm whitespace-pre-line leading-[1.9] font-semibold">{contact}</div>
          </div>
        </div>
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
        <StudioHeader title="Marriage Bio-Data Maker" subtitle="Traditional Hindi & English Shadi Bio-Data • A4 PDF" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[400px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div>
              <Label className="text-xs">Theme</Label>
              <Select className="h-9 text-xs mt-1" value={theme} onChange={(e) => setTheme(e.target.value as BioTheme)}>
                {(Object.keys(BIO_THEMES) as BioTheme[]).map((k) => <option key={k} value={k}>{BIO_THEMES[k].name}</option>)}
              </Select>
            </div>
            <div><Label className="font-hindi text-xs">मंत्र</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={mantra} onChange={(e) => setMantra(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">शीर्षक</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={heading} onChange={(e) => setHeading(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">फोटो अपलोड (वैकल्पिक)</Label><input type="file" accept="image/*" onChange={(e) => handlePhoto(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>
            <div><Label className="font-hindi text-xs">व्यक्तिगत विवरण</Label><Textarea rows={8} className="font-hindi text-xs mt-0.5" value={personal} onChange={(e) => setPersonal(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">पारिवारिक विवरण</Label><Textarea rows={6} className="font-hindi text-xs mt-0.5" value={family} onChange={(e) => setFamily(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">पता एवं संपर्क</Label><Textarea rows={3} className="font-hindi text-xs mt-0.5" value={contact} onChange={(e) => setContact(e.target.value)} /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: "calc(210mm * 0.65)", height: "calc(297mm * 0.65)", flexShrink: 0 }}>
              <div style={{ transform: "scale(0.65)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderBiodata()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderBiodata()}</div>
    </>
  );
}
