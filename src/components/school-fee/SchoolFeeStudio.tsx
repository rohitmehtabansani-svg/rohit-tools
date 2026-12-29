"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Languages,
  Loader2,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Save,
  Settings2,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_SCHOOL_FEE_DATA } from "@/lib/school-fee/defaults";
import {
  THEME_COLORS,
  type SchoolCardsPerPage,
  type SchoolFeeData,
  type SchoolFeeMode,
  type SchoolFeeTheme,
  type SchoolPageOrientation,
} from "@/lib/school-fee/types";
import { validateImageUpload } from "@/lib/security/upload";
import { SchoolFeeA4Sheet } from "./SchoolFeeCanvas";

export function SchoolFeeStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [data, setData] = useState<SchoolFeeData>(DEFAULT_SCHOOL_FEE_DATA);
  const [theme, setTheme] = useState<SchoolFeeTheme>("navy");
  const [orientation, setOrientation] = useState<SchoolPageOrientation>("portrait");
  const [cardsPerPage, setCardsPerPage] = useState<SchoolCardsPerPage>(1);
  const [zoom, setZoom] = useState(0.62);
  const [showMore, setShowMore] = useState(false);
  const [showHindiHelper, setShowHindiHelper] = useState(false);
  const [enInput, setEnInput] = useState("");
  const [hiOutput, setHiOutput] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [copiedHindi, setCopiedHindi] = useState(false);
  const [isSaving, startSaving] = useTransition();

  useEffect(() => {
    if (!showHindiHelper || !enInput.trim()) {
      setHiOutput("");
      return;
    }
    const timer = setTimeout(async () => {
      setIsTranslating(true);
      try {
        const res = await fetch(`/api/utils/transliterate?text=${encodeURIComponent(enInput)}`);
        if (res.ok) {
          const payload = await res.json();
          setHiOutput(payload.result ?? "");
        }
      } finally {
        setIsTranslating(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [enInput, showHindiHelper]);

  const update = <K extends keyof SchoolFeeData>(key: K, value: SchoolFeeData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const handleModeSwitch = (mode: SchoolFeeMode) => {
    setData((prev) => ({
      ...prev,
      mode,
      rightSignLabel: mode === "fee-card" ? "Accountant Sign." : "Recipient Sign.",
    }));
    setTheme(mode === "fee-card" ? "navy" : "bw");
    setCardsPerPage(mode === "fee-card" ? 1 : 2);
  };

  const handleLogoUpload = (file: File | null) => {
    if (!file) return;
    const check = validateImageUpload(file);
    if (!check.valid) {
      toast.error(check.error ?? "Invalid image");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        update("logoUrl", reader.result);
        toast.success("स्कूल लोगो जुड़ गया!");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleParticularChange = (id: string, field: "label" | "amount", value: string) => {
    setData((prev) => ({
      ...prev,
      particulars: prev.particulars.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    }));
  };

  const handleSave = () => {
    if (!isAuthenticated) {
      toast.error("सेव करने के लिए पहले लॉगिन करें।");
      return;
    }
    startSaving(async () => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceSlug: "school-fee-receipt-maker",
          title: `${data.schoolName || "School"} - ${data.mode === "fee-card" ? "Fee Card" : "Fee Receipt"}`,
          status: "draft",
          data,
          layoutConfig: { theme, cardsPerPage, orientation },
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "सेव नहीं हो सका।");
        return;
      }
      toast.success("प्रोजेक्ट आपके अकाउंट में सेव हो गया!");
    });
  };

  const handleCopyHindi = async () => {
    if (!hiOutput.trim()) return;
    await navigator.clipboard.writeText(hiOutput);
    setCopiedHindi(true);
    toast.success("हिंदी कॉपी हो गया!");
    setTimeout(() => setCopiedHindi(false), 1800);
  };

  const isLandscape = orientation === "landscape";
  const sheetW = isLandscape ? "297mm" : "210mm";
  const sheetH = isLandscape ? "210mm" : "297mm";

  return (
    <>
      {/* Dynamic A4 Portrait / Landscape print page override */}
      <style media="print">{`
        @page { size: A4 ${orientation} !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet {
          width: ${sheetW} !important;
          height: ${sheetH} !important;
        }
      `}</style>

      <div className="no-print flex flex-col min-h-screen bg-slate-100">
        {/* Top Toolbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={isAuthenticated ? "/dashboard" : "/services"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <Receipt className="h-4 w-4 text-blue-600 shrink-0" />
              <span className="text-sm font-bold text-slate-900 truncate">
                School Fee Card & Receipt Maker
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant={showHindiHelper ? "default" : "outline"}
              size="sm"
              onClick={() => setShowHindiHelper((v) => !v)}
              className={showHindiHelper ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-emerald-300 text-emerald-700 hover:bg-emerald-50"}
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="font-hindi">EN → हिं</span>
            </Button>

            <div className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {([1, 2, 4] as SchoolCardsPerPage[]).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setCardsPerPage(count)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer transition ${
                    cardsPerPage === count
                      ? "bg-white text-blue-700 shadow-sm border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {count}/A4
                </button>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving} className="hidden sm:inline-flex">
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              सेव
            </Button>

            <Button size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" /> प्रिंट / PDF
            </Button>
          </div>
        </header>

        {/* Top Quick EN -> Hindi Bar */}
        {showHindiHelper && (
          <div className="border-b border-emerald-200 bg-emerald-50/90 px-4 py-2.5">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-2 items-stretch md:items-center">
              <Input
                value={enInput}
                onChange={(e) => setEnInput(e.target.value)}
                placeholder="English mein likhein (jaise: aadarsh public school bhawanathpur)"
                className="h-9 text-sm bg-white border-emerald-200 flex-1"
                autoFocus
              />
              <div className="flex-1 flex items-center rounded-lg border border-emerald-300 bg-white px-3 h-9">
                <span className="font-hindi text-sm text-slate-900 truncate">
                  {isTranslating ? "बदल रहा है..." : hiOutput || "हिंदी टेक्स्ट यहाँ दिखेगा..."}
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" onClick={handleCopyHindi} disabled={!hiOutput.trim()} className="bg-emerald-600 hover:bg-emerald-700 text-white h-9">
                  {copiedHindi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedHindi ? "कॉपी हुआ!" : "Copy हिंदी"}
                </Button>
                <button type="button" onClick={() => setShowHindiHelper(false)} className="p-1.5 text-slate-500 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Split Studio */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[400px_1fr] min-h-0">
          {/* Left Form */}
          <aside className="bg-white border-r border-slate-200 lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14 overflow-y-auto p-4 space-y-4">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch("fee-card")}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  data.mode === "fee-card"
                    ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="text-xs font-bold text-slate-900">FEE CARD</p>
                <p className="font-hindi text-[10px] text-slate-500">12 महीने (April–March)</p>
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch("fee-receipt")}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  data.mode === "fee-receipt"
                    ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="text-xs font-bold text-slate-900">FEE RECEIPT</p>
                <p className="font-hindi text-[10px] text-slate-500">फ़ीस विवरण + कुल राशि</p>
              </button>
            </div>

            {/* Color Theme & Orientation Picker */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-hindi text-xs font-semibold text-slate-600">पेज ओरिएंटेशन:</span>
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  {(
                    [
                      { value: "portrait", label: "Portrait (खड़ा)" },
                      { value: "landscape", label: "Landscape (आड़ा)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setOrientation(opt.value);
                        if (opt.value === "landscape" && cardsPerPage === 1) {
                          setCardsPerPage(2);
                        }
                      }}
                      className={`font-hindi px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition ${
                        orientation === opt.value
                          ? "bg-white text-blue-700 shadow-sm border border-slate-200"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-hindi text-xs font-semibold text-slate-600">रंग चुनें:</span>
                <div className="flex gap-1.5">
                  {(Object.keys(THEME_COLORS) as SchoolFeeTheme[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTheme(key)}
                      title={THEME_COLORS[key].name}
                      className={`h-7 w-7 rounded-full border-2 cursor-pointer transition ${
                        theme === key ? "border-blue-500 scale-110" : "border-slate-200"
                      }`}
                      style={{ backgroundColor: THEME_COLORS[key].primary }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* School Info */}
            <div className="space-y-2.5 pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <h2 className="font-hindi text-xs font-bold text-slate-700">1. स्कूल की जानकारी</h2>
                <button
                  type="button"
                  onClick={() => {
                    setData(DEFAULT_SCHOOL_FEE_DATA);
                    setTheme("navy");
                    setOrientation("portrait");
                    setCardsPerPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-blue-600 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> रीसेट
                </button>
              </div>

              <div className="space-y-1">
                <Label className="font-hindi text-xs">स्कूल का नाम</Label>
                <Input
                  className="font-hindi h-9 text-sm font-medium"
                  value={data.schoolName}
                  onChange={(e) => update("schoolName", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">शहर / जगह</Label>
                  <Input
                    className="font-hindi h-9 text-xs"
                    value={data.schoolLocation}
                    onChange={(e) => update("schoolLocation", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">संपर्क नंबर</Label>
                  <Input
                    className="h-9 text-xs"
                    value={data.schoolContact}
                    onChange={(e) => update("schoolContact", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="font-hindi text-xs">पता</Label>
                <Input
                  className="font-hindi h-9 text-xs"
                  value={data.schoolAddress}
                  onChange={(e) => update("schoolAddress", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label className="font-hindi text-xs">स्कूल लोगो अपलोड (वॉटरमार्क में भी दिखेगा)</Label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0] ?? null)}
                  className="block w-full text-[11px] text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-blue-700"
                />
                {data.logoUrl && (
                  <button
                    type="button"
                    onClick={() => update("logoUrl", "")}
                    className="text-[11px] text-red-600 hover:underline cursor-pointer"
                  >
                    लोगो हटाएँ
                  </button>
                )}
              </div>
            </div>

            {/* Fee Receipt Particulars */}
            {data.mode === "fee-receipt" && (
              <div className="space-y-2 pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h2 className="font-hindi text-xs font-bold text-slate-700">2. फ़ीस विवरण (खाली भी छोड़ सकते हैं)</h2>
                  <button
                    type="button"
                    onClick={() =>
                      update("particulars", [
                        ...data.particulars,
                        { id: `fp-${Date.now()}`, label: "", amount: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> जोड़ें
                  </button>
                </div>
                <div className="space-y-1.5">
                  {data.particulars.map((row) => (
                    <div key={row.id} className="flex items-center gap-1.5">
                      <Input
                        className="h-8 text-xs flex-1"
                        placeholder="Fee item"
                        value={row.label}
                        onChange={(e) => handleParticularChange(row.id, "label", e.target.value)}
                      />
                      <Input
                        className="h-8 text-xs w-20"
                        placeholder="₹"
                        value={row.amount}
                        onChange={(e) => handleParticularChange(row.id, "amount", e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            "particulars",
                            data.particulars.filter((r) => r.id !== row.id)
                          )
                        }
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Collapsible Optional Student Pre-Fill & Note Settings */}
            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                className="w-full flex items-center justify-between py-2 text-xs font-semibold text-slate-600 hover:text-blue-700 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 font-hindi">
                  <Settings2 className="h-3.5 w-3.5" /> छात्र विवरण / नोट्स / साइन बदलें
                </span>
                {showMore ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showMore && (
                <div className="space-y-2.5 pt-2 pb-4">
                  <p className="font-hindi text-[11px] text-slate-500">
                    खाली छोड़ेंगे तो पेन से लिखने के लिए साफ़ लाइन प्रिंट होगी।
                  </p>
                  <Input className="h-8 text-xs" placeholder="Student Name (optional)" value={data.studentName} onChange={(e) => update("studentName", e.target.value)} />
                  <Input className="h-8 text-xs" placeholder="Father's Name (optional)" value={data.fatherName} onChange={(e) => update("fatherName", e.target.value)} />
                  <div className="grid grid-cols-2 gap-2">
                    <Input className="h-8 text-xs" placeholder="Class" value={data.studentClass} onChange={(e) => update("studentClass", e.target.value)} />
                    <Input className="h-8 text-xs" placeholder="Section" value={data.section} onChange={(e) => update("section", e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input className="h-8 text-xs" placeholder="Roll No." value={data.rollNo} onChange={(e) => update("rollNo", e.target.value)} />
                    {data.mode === "fee-card" ? (
                      <Input className="h-8 text-xs" placeholder="Admission No." value={data.admissionNo} onChange={(e) => update("admissionNo", e.target.value)} />
                    ) : (
                      <Input className="h-8 text-xs" placeholder="For Month" value={data.forMonth} onChange={(e) => update("forMonth", e.target.value)} />
                    )}
                  </div>
                  {data.mode === "fee-receipt" && (
                    <div className="grid grid-cols-2 gap-2">
                      <Input className="h-8 text-xs" placeholder="Receipt No." value={data.receiptNo} onChange={(e) => update("receiptNo", e.target.value)} />
                      <Input className="h-8 text-xs" placeholder="Date" value={data.receiptDate} onChange={(e) => update("receiptDate", e.target.value)} />
                    </div>
                  )}
                  {data.mode === "fee-card" && (
                    <>
                      <Input className="font-hindi h-8 text-xs" placeholder="स्कूल नारा (Motto)" value={data.motto} onChange={(e) => update("motto", e.target.value)} />
                      <Textarea rows={3} className="text-xs" value={data.importantNotes} onChange={(e) => update("importantNotes", e.target.value)} />
                      <div className="flex items-center justify-between">
                        <span className="font-hindi text-xs text-slate-700">पीछे लोगो वॉटरमार्क दिखाएँ</span>
                        <Switch checked={data.showWatermark} onCheckedChange={(v) => update("showWatermark", v)} />
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-hindi text-xs text-slate-700">काटने की डॉटेड लाइन</span>
                    <Switch checked={data.showCutMarks} onCheckedChange={(v) => update("showCutMarks", v)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input className="h-8 text-xs" value={data.leftSignLabel} onChange={(e) => update("leftSignLabel", e.target.value)} />
                    <Input className="h-8 text-xs" value={data.rightSignLabel} onChange={(e) => update("rightSignLabel", e.target.value)} />
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Right Live A4 Preview */}
          <main className="flex flex-col items-center p-4 lg:p-6 overflow-auto">
            <div className="w-full max-w-[960px] flex items-center justify-between gap-2 mb-3">
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900">
                  A4 {isLandscape ? "Landscape (297 × 210 mm)" : "Portrait (210 × 297 mm)"}
                </strong>{" "}
                • {cardsPerPage} {data.mode === "fee-card" ? "Card" : "Receipt"}
                {cardsPerPage > 1 ? "s" : ""}/Page
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm">
                <button type="button" onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.08).toFixed(2)))} className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer">
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-medium text-slate-700 w-10 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button type="button" onClick={() => setZoom((z) => Math.min(1, +(z + 0.08).toFixed(2)))} className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer">
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div style={{ width: `calc(${sheetW} * ${zoom})`, height: `calc(${sheetH} * ${zoom})`, flexShrink: 0 }}>
              <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15, 23, 42, 0.14)" }}>
                <SchoolFeeA4Sheet
                  data={data}
                  theme={theme}
                  cardsPerPage={cardsPerPage}
                  orientation={orientation}
                />
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-slate-500">
              प्रिंट सेटिंग: Paper = <strong>A4</strong>, Layout ={" "}
              <strong>{isLandscape ? "Landscape" : "Portrait"}</strong>, Margins ={" "}
              <strong>None</strong>, Scale = <strong>100%</strong>, Background Graphics ={" "}
              <strong>ON</strong>
            </p>
          </main>
        </div>
      </div>

      {/* True 100% A4 Print Root */}
      <div className="hidden print:block print-only-root">
        <SchoolFeeA4Sheet
          data={data}
          theme={theme}
          cardsPerPage={cardsPerPage}
          orientation={orientation}
        />
      </div>
    </>
  );
}
