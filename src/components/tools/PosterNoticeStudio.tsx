"use client";

import React, { useState } from "react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";

const POSTER_PRESETS = {
  notice: {
    label: "आवश्यक सूचना (Notice)",
    badge: "आवश्यक सूचना",
    headline: "आज दुकान / कार्यालय बंद रहेगा",
    body: "सभी सम्मानित ग्राहकों एवं अभिभावकों को सूचित किया जाता है कि आवश्यक कार्यवश आज कार्यालय बंद रहेगा। कल सुबह 9:00 बजे से नियमित कार्य प्रारंभ होगा।",
    footer: "धन्यवाद • संपर्क: 98XXXXXX01",
    bg: "#ffffff",
    primary: "#b91c1c",
    accent: "#fef2f2",
  },
  tolet: {
    label: "किराये के लिए खाली (To-Let)",
    badge: "TO-LET / किराये पर उपलब्ध",
    headline: "कमरा / दुकान किराये के लिए खाली है",
    body: "बिजली, पानी एवं पार्किंग की सुविधा उपलब्ध। परिवार एवं छात्रों के लिए उपयुक्त स्थान।\n\nपता: मेन रोड, [स्थान का नाम]",
    footer: "संपर्क करें: 98XXXXXX01",
    bg: "#fffdf5",
    primary: "#1e3a8a",
    accent: "#eff6ff",
  },
  admission: {
    label: "Admission Open / कोचिंग प्रचार",
    badge: "ADMISSION OPEN 2027",
    headline: "आदर्श पब्लिक स्कूल / कोचिंग सेंटर",
    body: "नर्सरी से कक्षा 12वीं तक नए सत्र के लिए नामांकन प्रारंभ।\n• अनुभवी शिक्षक\n• कंप्यूटर लैब एवं डिजिटल क्लास\n• सुरक्षित वाहन सुविधा",
    footer: "अभी संपर्क करें: 98XXXXXX01",
    bg: "#ffffff",
    primary: "#065f46",
    accent: "#ecfdf5",
  },
  sale: {
    label: "धमाका ऑफर / सेल (Sale)",
    badge: "MEGA OFFER",
    headline: "विशेष छूट! सीमित समय के लिए",
    body: "सभी डिजिटल प्रिंटिंग, ऑनलाइन फ़ॉर्म एवं फ़ोटो सेवा पर आकर्षक दाम।\nआज ही पधारें!",
    footer: "स्थान: [दुकान का नाम] • मो.: 98XXXXXX01",
    bg: "#fffbeb",
    primary: "#9a3412",
    accent: "#fef3c7",
  },
} as const;

type PresetKey = keyof typeof POSTER_PRESETS;

export function PosterNoticeStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("landscape");
  const [badge, setBadge] = useState<string>(POSTER_PRESETS.notice.badge);
  const [headline, setHeadline] = useState<string>(POSTER_PRESETS.notice.headline);
  const [body, setBody] = useState<string>(POSTER_PRESETS.notice.body);
  const [footer, setFooter] = useState<string>(POSTER_PRESETS.notice.footer);
  const [primary, setPrimary] = useState<string>(POSTER_PRESETS.notice.primary);
  const [accent, setAccent] = useState<string>(POSTER_PRESETS.notice.accent);

  const loadPreset = (k: PresetKey) => {
    const p = POSTER_PRESETS[k];
    setBadge(p.badge);
    setHeadline(p.headline);
    setBody(p.body);
    setFooter(p.footer);
    setPrimary(p.primary);
    setAccent(p.accent);
  };

  const isLand = orientation === "landscape";
  const wMm = isLand ? "297mm" : "210mm";
  const hMm = isLand ? "210mm" : "297mm";

  const renderPoster = () => (
    <div
      className="a4-print-sheet font-hindi box-border bg-white flex flex-col p-8"
      style={{ width: wMm, height: hMm }}
    >
      <div
        className="flex-1 flex flex-col justify-between items-center text-center rounded-3xl p-12"
        style={{ border: `4mm solid ${primary}`, background: accent }}
      >
        <div
          className="px-10 py-2.5 rounded-full text-white font-extrabold tracking-wide text-2xl shadow"
          style={{ background: primary }}
        >
          {badge}
        </div>

        <div className="space-y-6 max-w-4xl">
          <h1
            className={`${isLand ? "text-5xl" : "text-4xl"} font-extrabold leading-tight`}
            style={{ color: primary }}
          >
            {headline}
          </h1>
          <p className="text-2xl whitespace-pre-line leading-relaxed text-slate-900 font-medium">
            {body}
          </p>
        </div>

        <div
          className="w-full rounded-2xl py-4 px-8 text-white font-extrabold text-2xl"
          style={{ background: primary }}
        >
          {footer}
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
        <StudioHeader title="Poster, Notice & Offer Banner Maker" subtitle="To-Let • Notice • Admission • Sale • A4 Print" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div>
              <Label className="font-hindi text-xs font-bold">Ready Preset चुनें</Label>
              <Select className="font-hindi h-9 text-xs mt-1" defaultValue="notice" onChange={(e) => loadPreset(e.target.value as PresetKey)}>
                {(Object.keys(POSTER_PRESETS) as PresetKey[]).map((k) => <option key={k} value={k}>{POSTER_PRESETS[k].label}</option>)}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Select className="h-8 text-xs" value={orientation} onChange={(e) => setOrientation(e.target.value as "landscape" | "portrait")}>
                <option value="landscape">A4 Landscape</option>
                <option value="portrait">A4 Portrait</option>
              </Select>
              <label className="text-xs flex items-center justify-end gap-2">Theme Color <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="h-7 w-9 cursor-pointer" /></label>
            </div>
            <div><Label className="font-hindi text-xs">Top Badge</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={badge} onChange={(e) => setBadge(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">Big Headline</Label><Textarea rows={2} className="font-hindi text-xs mt-0.5 font-semibold" value={headline} onChange={(e) => setHeadline(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">Main Text</Label><Textarea rows={5} className="font-hindi text-xs mt-0.5" value={body} onChange={(e) => setBody(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">Bottom Bar / Contact</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={footer} onChange={(e) => setFooter(e.target.value)} /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: `calc(${wMm} * 0.62)`, height: `calc(${hMm} * 0.62)`, flexShrink: 0 }}>
              <div style={{ transform: "scale(0.62)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderPoster()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderPoster()}</div>
    </>
  );
}
