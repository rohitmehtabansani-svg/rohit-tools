"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { getHindiWeekday } from "@/lib/shok-sandesh/dates";
import { validateImageUpload } from "@/lib/security/upload";
import { toast } from "sonner";

const INV_THEMES = {
  crimson: { name: "Wedding Red & Gold", primary: "#881337", accent: "#b45309", bg: "#fffaf5" },
  saffron: { name: "Shubh Saffron", primary: "#9a3412", accent: "#d97706", bg: "#fffdf5" },
  royal: { name: "Royal Blue", primary: "#1e3a8a", accent: "#2563eb", bg: "#ffffff" },
  emerald: { name: "Festival Green", primary: "#065f46", accent: "#059669", bg: "#f7fffb" },
  bw: { name: "Classic B&W", primary: "#111111", accent: "#333333", bg: "#ffffff" },
} as const;

const OCCASION_PRESETS = {
  wedding: {
    label: "शुभ विवाह (Wedding)",
    mantra: "॥ श्री गणेशाय नमः ॥",
    heading: "शुभ विवाह निमंत्रण",
    highlight: "आयुष्मती [नाम] संग चि. [नाम]",
    message: "ईश्वर की असीम अनुकम्पा से हमारे परिवार में शुभ विवाह का आयोजन किया जा रहा है। कृपया सपरिवार पधारकर वर-वधू को आशीर्वाद दें।",
  },
  grih: {
    label: "गृह प्रवेश (House Warming)",
    mantra: "॥ शुभ गृह प्रवेश ॥",
    heading: "गृह प्रवेश निमंत्रण",
    highlight: "नवीन भवन पूजा एवं प्रीतिभोज",
    message: "परमपिता परमेश्वर की कृपा से हमारे नवीन निवास का शुभ गृह प्रवेश एवं पूजा पाठ सुनिश्चित हुआ है। आप सादर आमंत्रित हैं।",
  },
  birthday: {
    label: "जन्मदिन (Birthday Party)",
    mantra: "★ शुभ जन्मदिन ★",
    heading: "जन्मदिन निमंत्रण",
    highlight: "चिरंजीवी [बच्चे का नाम]",
    message: "हमारे प्रिय पुत्र/पुत्री के जन्मदिन के शुभ अवसर पर केक कटिंग एवं स्नेह भोज का आयोजन है। आप सपरिवार सादर आमंत्रित हैं।",
  },
  mundan: {
    label: "मुंडन संस्कार",
    mantra: "॥ श्री गणेशाय नमः ॥",
    heading: "मुंडन संस्कार निमंत्रण",
    highlight: "बालक [नाम] का मुंडन संस्कार",
    message: "भगवान की कृपा से हमारे परिवार में मुंडन संस्कार का शुभ आयोजन होने जा रहा है। कृपया पधारकर बच्चे को आशीर्वाद दें।",
  },
  katha: {
    label: "सत्यनारायण कथा / पूजा",
    mantra: "॥ ॐ नमो भगवते वासुदेवाय ॥",
    heading: "धार्मिक आयोजन निमंत्रण",
    highlight: "श्री सत्यनारायण कथा एवं प्रसाद वितरण",
    message: "हमारे निज निवास पर श्री सत्यनारायण भगवान की कथा एवं हवन पूजन का आयोजन रखा गया है। कृपया सपरिवार पधारकर पुण्य लाभ लें।",
  },
  naamkaran: {
    label: "नामकरण संस्कार",
    mantra: "॥ शुभ नामकरण ॥",
    heading: "नामकरण संस्कार निमंत्रण",
    highlight: "नवजात शिशु का नामकरण उत्सव",
    message: "हमारे घर नन्हे मेहमान के आगमन की खुशी में नामकरण संस्कार एवं प्रीतिभोज का आयोजन रखा गया है। आप सादर आमंत्रित हैं।",
  },
} as const;

type InvTheme = keyof typeof INV_THEMES;
type PresetKey = keyof typeof OCCASION_PRESETS;

export function InvitationCardStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [theme, setTheme] = useState<InvTheme>("crimson");
  const [orientation, setOrientation] = useState<"landscape" | "portrait">("landscape");
  const [topMantra, setTopMantra] = useState<string>(OCCASION_PRESETS.wedding.mantra);
  const [heading, setHeading] = useState<string>(OCCASION_PRESETS.wedding.heading);
  const [message, setMessage] = useState<string>(OCCASION_PRESETS.wedding.message);
  const [hostNames, setHostNames] = useState("श्री [नाम] एवं श्रीमती [नाम]");
  const [highlightTitle, setHighlightTitle] = useState<string>(OCCASION_PRESETS.wedding.highlight);
  const [venue, setVenue] = useState("निज निवास परिसर, ग्राम–[गांव]");
  const [rsvpLine, setRsvpLine] = useState("विशेष आग्रह: सपरिवार पधारें।");
  const [mobile, setMobile] = useState("98XXXXXX01");
  const [emblemUrl, setEmblemUrl] = useState("");
  const [fontScale, setFontScale] = useState(1);
  const [cardsPerPage, setCardsPerPage] = useState<1 | 2 | 4>(4);
  const [events, setEvents] = useState([
    { id: "ev-1", name: "तिलक / हल्दी", date: "2027-02-10", day: getHindiWeekday("2027-02-10"), time: "दोपहर 2:00 बजे" },
    { id: "ev-2", name: "शुभ विवाह", date: "2027-02-12", day: getHindiWeekday("2027-02-12"), time: "रात्रि 8:00 बजे" },
  ]);

  const applyPreset = (key: PresetKey) => {
    const p = OCCASION_PRESETS[key];
    setTopMantra(p.mantra);
    setHeading(p.heading);
    setHighlightTitle(p.highlight);
    setMessage(p.message);
    toast.success(`Loaded preset: ${p.label}`);
  };

  const handleEmblem = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid image");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setEmblemUrl(r.result);
    r.readAsDataURL(file);
  };

  const c = INV_THEMES[theme];
  const isLand = orientation === "landscape";
  const wMm = isLand ? "297mm" : "210mm";
  const hMm = isLand ? "210mm" : "297mm";
  const scale = (cardsPerPage === 1 ? 1.5 : cardsPerPage === 2 ? 1.15 : 0.88) * fontScale;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;

  const renderCard = () => (
    <div
      className="font-hindi w-full h-full box-border flex flex-col"
      style={{ background: c.bg, color: c.primary, border: `0.9mm solid ${c.primary}`, padding: "1.2mm" }}
    >
      <div className="flex-1 flex flex-col justify-between text-center px-5 py-3" style={{ border: `0.35mm solid ${c.accent}` }}>
        <div>
          {emblemUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={emblemUrl} alt="" style={{ height: cardsPerPage === 4 ? "10mm" : "16mm", margin: "0 auto 1mm", objectFit: "contain" }} />
          )}
          <div style={{ fontSize: pt(8.4), color: c.accent, fontWeight: 700 }}>{topMantra}</div>
          <div className="font-bold mt-0.5 inline-block px-5 py-0.5 rounded-full text-white" style={{ fontSize: pt(12.2), background: c.primary }}>
            {heading}
          </div>
          <div style={{ fontSize: pt(10.8), fontWeight: 700, color: c.accent, marginTop: "1.8mm" }}>{highlightTitle}</div>
        </div>

        <p style={{ fontSize: pt(8.1), lineHeight: 1.45, color: "#1e293b" }} className="my-1">{message}</p>

        <div className="space-y-0.5 my-1">
          {events.map((ev) => (
            <div key={ev.id} style={{ fontSize: pt(7.8), color: "#0f172a" }}>
              <strong style={{ color: c.primary }}>{ev.name}:</strong> {ev.date} ({ev.day}) — {ev.time}
            </div>
          ))}
        </div>

        <div className="border-t pt-1.5" style={{ borderColor: `${c.accent}55`, fontSize: pt(7.4) }}>
          <div className="font-bold" style={{ color: c.primary }}>विनित: {hostNames}</div>
          <div className="text-slate-700">{venue}</div>
          {rsvpLine && <div className="text-slate-600 italic">{rsvpLine}</div>}
          <div className="font-semibold" style={{ color: c.accent }}>संपर्क: {mobile}</div>
        </div>
      </div>
    </div>
  );

  const renderSheet = () => (
    <div
      className="a4-print-sheet bg-white box-border grid"
      style={{
        width: wMm,
        height: hMm,
        padding: "5mm",
        gap: "5mm",
        gridTemplateColumns: cardsPerPage === 1 ? "1fr" : cardsPerPage === 2 && !isLand ? "1fr" : "1fr 1fr",
        gridTemplateRows: cardsPerPage === 4 || (cardsPerPage === 2 && !isLand) ? "1fr 1fr" : "1fr",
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
        @page { size: A4 ${orientation} !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: ${wMm} !important; height: ${hMm} !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Invitation Card Maker Pro" subtitle="6 Occasion Presets • Portrait/Landscape • 1/2/4-up Print" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[390px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-2.5 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div>
              <Label className="font-hindi text-xs font-bold">Ready Occasion Preset (1-Click)</Label>
              <Select className="font-hindi h-9 text-xs mt-1" defaultValue="wedding" onChange={(e) => applyPreset(e.target.value as PresetKey)}>
                {(Object.keys(OCCASION_PRESETS) as PresetKey[]).map((k) => <option key={k} value={k}>{OCCASION_PRESETS[k].label}</option>)}
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <Select className="h-8 text-xs" value={theme} onChange={(e) => setTheme(e.target.value as InvTheme)}>
                {(Object.keys(INV_THEMES) as InvTheme[]).map((k) => <option key={k} value={k}>{INV_THEMES[k].name}</option>)}
              </Select>
              <Select className="h-8 text-xs" value={orientation} onChange={(e) => setOrientation(e.target.value as "landscape" | "portrait")}>
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
              </Select>
              <Select className="h-8 text-xs" value={String(cardsPerPage)} onChange={(e) => setCardsPerPage(Number(e.target.value) as 1 | 2 | 4)}>
                <option value="1">1/A4</option>
                <option value="2">2/A4</option>
                <option value="4">4/A4</option>
              </Select>
            </div>

            <div><Label className="font-hindi text-xs">मंगल मंत्र</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={topMantra} onChange={(e) => setTopMantra(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">शीर्षक</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={heading} onChange={(e) => setHeading(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">मुख्य नाम / अवसर</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={highlightTitle} onChange={(e) => setHighlightTitle(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">निमंत्रण संदेश</Label><Textarea rows={3} className="font-hindi text-xs mt-0.5" value={message} onChange={(e) => setMessage(e.target.value)} /></div>
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <div className="flex justify-between items-center">
                <Label className="font-hindi text-xs font-bold">कार्यक्रम सूची</Label>
                <button type="button" onClick={() => setEvents([...events, { id: `ev-${Date.now()}`, name: "", date: "", day: "", time: "" }])} className="text-xs text-blue-600 inline-flex items-center gap-0.5 cursor-pointer"><Plus className="h-3 w-3" /> जोड़ें</button>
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
            <div><Label className="font-hindi text-xs">विनित</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={hostNames} onChange={(e) => setHostNames(e.target.value)} /></div>
            <div><Label className="font-hindi text-xs">स्थल / पता</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={venue} onChange={(e) => setVenue(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="font-hindi text-[11px]">विशेष आग्रह</Label><Input className="font-hindi h-8 text-xs" value={rsvpLine} onChange={(e) => setRsvpLine(e.target.value)} /></div>
              <div><Label className="font-hindi text-[11px]">मोबाइल</Label><Input className="h-8 text-xs" value={mobile} onChange={(e) => setMobile(e.target.value)} /></div>
            </div>
            <div><Label className="font-hindi text-xs">गणेशजी / लोगो इमेज (Optional)</Label><input type="file" accept="image/*" onChange={(e) => handleEmblem(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>
            <div><div className="flex justify-between text-[11px]"><span>Font Size</span><span>{Math.round(fontScale * 100)}%</span></div><input type="range" min={0.8} max={1.25} step={0.05} value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} className="w-full accent-blue-600" /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: `calc(${wMm} * 0.62)`, height: `calc(${hMm} * 0.62)`, flexShrink: 0 }}>
              <div style={{ transform: "scale(0.62)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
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
