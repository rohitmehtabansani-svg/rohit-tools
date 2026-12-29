"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { getHindiWeekday } from "@/lib/shok-sandesh/dates";

const INV_THEMES = {
  crimson: { name: "Wedding Red & Gold", primary: "#881337", accent: "#b45309", bg: "#fffaf5" },
  saffron: { name: "Shubh Saffron", primary: "#9a3412", accent: "#d97706", bg: "#fffdf5" },
  royal: { name: "Royal Blue", primary: "#1e3a8a", accent: "#2563eb", bg: "#ffffff" },
  bw: { name: "Classic B&W", primary: "#111111", accent: "#333333", bg: "#ffffff" },
} as const;

type InvTheme = keyof typeof INV_THEMES;

export function InvitationCardStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [theme, setTheme] = useState<InvTheme>("crimson");
  const [topMantra, setTopMantra] = useState("॥ श्री गणेशाय नमः ॥");
  const [heading, setHeading] = useState("शुभ विवाह निमंत्रण");
  const [message, setMessage] = useState(
    "ईश्वर की असीम अनुकम्पा से हमारे परिवार में मांगलिक कार्यक्रम का आयोजन किया जा रहा है। कृपया सपरिवार पधारकर हमें अनुगृहीत करें।"
  );
  const [hostNames, setHostNames] = useState("श्री [नाम] एवं श्रीमती [नाम]");
  const [highlightTitle, setHighlightTitle] = useState("आयुष्मती [नाम] संग चि. [नाम]");
  const [venue, setVenue] = useState("निज निवास परिसर, ग्राम–[गांव]");
  const [mobile, setMobile] = useState("98XXXXXX01");
  const [cardsPerPage, setCardsPerPage] = useState<1 | 2 | 4>(4);
  const [events, setEvents] = useState([
    { id: "ev-1", name: "तिलक / हल्दी", date: "2027-02-10", day: getHindiWeekday("2027-02-10"), time: "दोपहर 2:00 बजे" },
    { id: "ev-2", name: "शुभ विवाह", date: "2027-02-12", day: getHindiWeekday("2027-02-12"), time: "रात्रि 8:00 बजे" },
  ]);

  const c = INV_THEMES[theme];
  const scale = cardsPerPage === 1 ? 1.55 : cardsPerPage === 2 ? 1.15 : 0.9;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;

  const renderCard = () => (
    <div
      className="font-hindi w-full h-full box-border flex flex-col"
      style={{ background: c.bg, color: c.primary, border: `0.9mm solid ${c.primary}`, padding: "1.2mm" }}
    >
      <div
        className="flex-1 flex flex-col justify-between text-center px-5 py-3"
        style={{ border: `0.35mm solid ${c.accent}` }}
      >
        <div>
          <div style={{ fontSize: pt(8.5), color: c.accent, fontWeight: 700 }}>{topMantra}</div>
          <div
            className="font-bold mt-0.5 inline-block px-5 py-0.5 rounded-full text-white"
            style={{ fontSize: pt(12.5), background: c.primary }}
          >
            {heading}
          </div>
          <div style={{ fontSize: pt(11), fontWeight: 700, color: c.accent, marginTop: "1.8mm" }}>
            {highlightTitle}
          </div>
        </div>

        <p style={{ fontSize: pt(8.2), lineHeight: 1.45, color: "#1e293b" }} className="my-1">
          {message}
        </p>

        <div className="space-y-0.5 my-1">
          {events.map((ev) => (
            <div key={ev.id} style={{ fontSize: pt(7.8), color: "#0f172a" }}>
              <strong style={{ color: c.primary }}>{ev.name}:</strong> {ev.date} ({ev.day}) — {ev.time}
            </div>
          ))}
        </div>

        <div className="border-t pt-1.5" style={{ borderColor: `${c.accent}55`, fontSize: pt(7.6) }}>
          <div className="font-bold" style={{ color: c.primary }}>विनित: {hostNames}</div>
          <div className="text-slate-700">{venue}</div>
          <div className="font-semibold" style={{ color: c.accent }}>संपर्क: {mobile}</div>
        </div>
      </div>
    </div>
  );

  const renderSheet = () => (
    <div
      className="a4-print-sheet bg-white box-border grid"
      style={{
        width: "297mm",
        height: "210mm",
        padding: "5mm",
        gap: "5mm",
        gridTemplateColumns: cardsPerPage === 1 ? "1fr" : "1fr 1fr",
        gridTemplateRows: cardsPerPage === 4 ? "1fr 1fr" : "1fr",
      }}
    >
      {Array.from({ length: cardsPerPage }).map((_, i) => (
        <div key={i} className="min-w-0 min-h-0" style={{ border: "0.2mm dashed #cbd5e1" }}>
          {renderCard()}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 landscape !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 297mm !important; height: 210mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Invitation Card Maker" subtitle="Hindi & English • A4 Landscape 1/2/4-up Print" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Theme</Label>
                <Select className="h-9 text-xs mt-1" value={theme} onChange={(e) => setTheme(e.target.value as InvTheme)}>
                  {(Object.keys(INV_THEMES) as InvTheme[]).map((k) => <option key={k} value={k}>{INV_THEMES[k].name}</option>)}
                </Select>
              </div>
              <div>
                <Label className="text-xs">Cards / A4</Label>
                <Select className="h-9 text-xs mt-1" value={String(cardsPerPage)} onChange={(e) => setCardsPerPage(Number(e.target.value) as 1 | 2 | 4)}>
                  <option value="1">1 Card</option>
                  <option value="2">2 Cards</option>
                  <option value="4">4 Cards (2×2)</option>
                </Select>
              </div>
            </div>
            <div><Label className="font-hindi text-xs">मंगल मंत्र</Label><Input className="font-hindi h-8 text-xs mt-1" value={topMantra} onChange={(e) => setTopMantra(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">कार्यक्रम शीर्षक</Label><Input className="font-hindi h-8 text-xs mt-1" value={heading} onChange={(e) => setHeading(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">मुख्य नाम (वर-वधू / अवसर)</Label><Input className="font-hindi h-8 text-xs mt-1" value={highlightTitle} onChange={(e) => setHighlightTitle(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">निमंत्रण संदेश</Label><Textarea rows={3} className="font-hindi text-xs mt-1" value={message} onChange={(e) => setMessage(e.target.value)} /></div>

            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <div className="flex justify-between items-center">
                <Label className="font-hindi text-xs font-bold">कार्यक्रम सूची</Label>
                <button type="button" onClick={() => setEvents([...events, { id: `ev-${Date.now()}`, name: "", date: "", day: "", time: "" }])} className="text-xs text-blue-600 inline-flex items-center gap-0.5 cursor-pointer">
                  <Plus className="h-3 w-3" /> जोड़ें
                </button>
              </div>
              {events.map((ev) => (
                <div key={ev.id} className="p-2 border border-slate-200 rounded bg-slate-50 space-y-1">
                  <div className="flex gap-1">
                    <Input className="font-hindi h-7 text-xs bg-white" placeholder="कार्यक्रम" value={ev.name} onChange={(e) => setEvents(events.map((x) => x.id === ev.id ? { ...x, name: e.target.value } : x))} />
                    <button type="button" onClick={() => setEvents(events.filter((x) => x.id !== ev.id))} className="text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <Input type="date" className="h-7 text-[11px] bg-white" value={ev.date} onChange={(e) => setEvents(events.map((x) => x.id === ev.id ? { ...x, date: e.target.value, day: getHindiWeekday(e.target.value) } : x))} />
                    <Input className="font-hindi h-7 text-xs bg-white" placeholder="समय" value={ev.time} onChange={(e) => setEvents(events.map((x) => x.id === ev.id ? { ...x, time: e.target.value } : x))} />
                  </div>
                </div>
              ))}
            </div>

            <div><Label className="font-hindi text-xs">विनित / आयोजक</Label><Input className="font-hindi h-8 text-xs mt-1" value={hostNames} onChange={(e) => setHostNames(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">स्थल / पता</Label><Input className="font-hindi h-8 text-xs mt-1" value={venue} onChange={(e) => setVenue(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">संपर्क नंबर</Label><Input className="h-8 text-xs mt-1" value={mobile} onChange={(e) => setMobile(e.target.value)} /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: "calc(297mm * 0.65)", height: "calc(210mm * 0.65)", flexShrink: 0 }}>
              <div style={{ transform: "scale(0.65)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderSheet()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderSheet()}</div>
    </>
  );
}
