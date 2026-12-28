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
  Download,
  Languages,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Settings2,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_SHOK_DATA,
  DEFAULT_SHOK_STYLE,
  RELATION_OPTIONS,
} from "@/lib/shok-sandesh/defaults";
import { getHindiWeekday } from "@/lib/shok-sandesh/dates";
import { krutiDevToUnicode } from "@/lib/shok-sandesh/krutidev";
import { SHOK_TEMPLATES } from "@/lib/shok-sandesh/templates";
import { validateImageUpload } from "@/lib/security/upload";
import type {
  CardsPerPage,
  ProgramRow,
  ShokFontFamily,
  ShokSandeshData,
  ShokSandeshStyle,
  ShokTemplateSlug,
} from "@/lib/shok-sandesh/types";
import { ShokA4Sheet } from "./ShokCardCanvas";

export interface InitialProjectPayload {
  id: string;
  title: string;
  data: ShokSandeshData;
  style: ShokSandeshStyle;
  cardsPerPage: CardsPerPage;
}

export function ShokSandeshStudio({
  isAuthenticated,
  initialProject,
}: {
  isAuthenticated: boolean;
  initialProject?: InitialProjectPayload | null;
}) {
  const [projectId, setProjectId] = useState<string | undefined>(initialProject?.id);
  const [projectTitle, setProjectTitle] = useState(
    initialProject?.title ?? "शोक संदेश"
  );
  const [data, setData] = useState<ShokSandeshData>(initialProject?.data ?? DEFAULT_SHOK_DATA);
  const [style, setStyle] = useState<ShokSandeshStyle>(initialProject?.style ?? DEFAULT_SHOK_STYLE);
  const [cardsPerPage, setCardsPerPage] = useState<CardsPerPage>(
    initialProject?.cardsPerPage ?? 4
  );
  const [zoom, setZoom] = useState<number>(0.68);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [krutiInput, setKrutiInput] = useState("");
  const [krutiOutput, setKrutiOutput] = useState("");
  const [showHindiHelper, setShowHindiHelper] = useState(false);
  const [enInput, setEnInput] = useState("");
  const [hiOutput, setHiOutput] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [copiedHindi, setCopiedHindi] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSaving, startSaving] = useTransition();

  useEffect(() => {
    if (!showHindiHelper) return;
    const trimmed = enInput.trim();
    if (!trimmed) {
      setHiOutput("");
      return;
    }
    const timer = setTimeout(async () => {
      setIsTranslating(true);
      try {
        const res = await fetch(
          `/api/utils/transliterate?text=${encodeURIComponent(enInput)}`
        );
        if (res.ok) {
          const payload = await res.json();
          setHiOutput(payload.result ?? "");
        }
      } catch {
        // silent fallback
      } finally {
        setIsTranslating(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [enInput, showHindiHelper]);

  const handleCopyHindi = async () => {
    if (!hiOutput.trim()) return;
    try {
      await navigator.clipboard.writeText(hiOutput);
      setCopiedHindi(true);
      toast.success("हिंदी टेक्स्ट कॉपी हो गया! अब किसी भी बॉक्स में Paste करें।");
      setTimeout(() => setCopiedHindi(false), 1800);
    } catch {
      toast.error("कॉपी नहीं हो सका, टेक्स्ट सिलेक्ट करके Ctrl+C करें।");
    }
  };

  const updateData = <K extends keyof ShokSandeshData>(key: K, value: ShokSandeshData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const updateStyle = <K extends keyof ShokSandeshStyle>(key: K, value: ShokSandeshStyle[K]) => {
    setStyle((prev) => ({ ...prev, [key]: value }));
  };

  const handleDeathDateChange = (isoDate: string) => {
    setData((prev) => ({
      ...prev,
      deathDate: isoDate,
      deathDay: getHindiWeekday(isoDate),
    }));
  };

  const handleProgramChange = (id: string, field: keyof ProgramRow, value: string) => {
    setData((prev) => ({
      ...prev,
      programs: prev.programs.map((row) => {
        if (row.id !== id) return row;
        if (field === "date") {
          return { ...row, date: value, day: getHindiWeekday(value) };
        }
        return { ...row, [field]: value };
      }),
    }));
  };

  const addProgramRow = () => {
    if (data.programs.length >= 6) {
      toast.error("अधिकतम 6 कार्यक्रम रख सकते हैं।");
      return;
    }
    setData((prev) => ({
      ...prev,
      programs: [
        ...prev.programs,
        { id: `p-${Date.now()}`, name: "", date: "", day: "", time: "" },
      ],
    }));
  };

  const removeProgramRow = (id: string) => {
    setData((prev) => ({
      ...prev,
      programs: prev.programs.filter((row) => row.id !== id),
    }));
  };

  const handleTemplateSelect = (slug: ShokTemplateSlug) => {
    setStyle((prev) => ({ ...prev, templateSlug: slug }));
  };

  const handlePhotoUpload = (file: File | null) => {
    if (!file) return;
    const check = validateImageUpload(file);
    if (!check.valid) {
      toast.error(check.error ?? "Invalid image");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateData("portraitImageUrl", reader.result);
        toast.success("फोटो जुड़ गई!");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProject = () => {
    if (!isAuthenticated) {
      toast.error("सेव करने के लिए पहले लॉगिन करें।");
      return;
    }
    startSaving(async () => {
      try {
        const res = await fetch("/api/projects", {
          method: projectId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: projectId,
            serviceSlug: "shok-sandesh-maker",
            title: projectTitle.trim() || data.deceasedName || "शोक संदेश",
            status: "draft",
            data,
            layoutConfig: { style, cardsPerPage },
          }),
        });
        const payload = await res.json();
        if (!res.ok) {
          toast.error(payload.error || "सेव नहीं हो सका।");
          return;
        }
        if (payload.project?.id) setProjectId(payload.project.id);
        toast.success("प्रोजेक्ट सेव हो गया!");
      } catch {
        toast.error("नेटवर्क त्रुटि। फिर से कोशिश करें।");
      }
    });
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      const res = await fetch("/api/pdf/shok-sandesh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, style, cardsPerPage }),
      });

      if (!res.ok) {
        if (res.status === 503) {
          toast.info("सीधे Browser Print → Save as PDF (A4 Landscape, 100%) खुल रहा है।");
          window.print();
          return;
        }
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "PDF नहीं बन सकी — प्रिंट बटन दबाकर Save as PDF करें।");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `shok-sandesh-${cardsPerPage}-per-a4-landscape.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("A4 Landscape PDF डाउनलोड हो गई!");
    } catch {
      window.print();
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleReset = () => {
    setData(DEFAULT_SHOK_DATA);
    setStyle(DEFAULT_SHOK_STYLE);
    setCardsPerPage(4);
    toast.success("डिफ़ॉल्ट कार्ड रीसेट हो गया।");
  };

  return (
    <>
      <div className="no-print flex flex-col min-h-screen bg-slate-100">
        {/* Clean Simple Top Toolbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={isAuthenticated ? "/dashboard" : "/services"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              title="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <input
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="font-hindi text-sm font-bold text-slate-900 bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none truncate max-w-[160px] sm:max-w-[240px]"
              aria-label="Project title"
            />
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

            {/* Quick Cards per Sheet */}
            <div className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {([4, 2, 1] as CardsPerPage[]).map((count) => (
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

            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveProject}
              disabled={isSaving}
              className="hidden sm:inline-flex"
            >
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              सेव
            </Button>

            <Button size="sm" onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700">
              <Printer className="h-3.5 w-3.5" />
              प्रिंट करें (A4)
            </Button>

            <Button variant="outline" size="sm" onClick={handleDownloadPdf} disabled={isExportingPdf}>
              {isExportingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">PDF</span>
            </Button>
          </div>
        </header>

        {/* Top Quick English → Hindi Typing & Copy Bar */}
        {showHindiHelper && (
          <div className="border-b border-emerald-200 bg-emerald-50/90 px-4 py-3">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
              <div className="flex-1 flex flex-col sm:flex-row gap-2">
                <Input
                  value={enInput}
                  onChange={(e) => setEnInput(e.target.value)}
                  placeholder="English mein likhein (jaise: sv. ram prasad yadav, dashgatra)"
                  className="h-9 text-sm bg-white border-emerald-200 flex-1"
                  autoFocus
                />
                <div className="flex-1 flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-3 h-9 min-w-0">
                  <span className="font-hindi text-sm font-medium text-slate-900 truncate flex-1">
                    {isTranslating ? (
                      <span className="text-slate-400 text-xs">बदल रहा है...</span>
                    ) : hiOutput ? (
                      hiOutput
                    ) : (
                      <span className="text-slate-400 text-xs">हिंदी टेक्स्ट यहाँ दिखेगा...</span>
                    )}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCopyHindi}
                  disabled={!hiOutput.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white h-9"
                >
                  {copiedHindi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedHindi ? "कॉपी हुआ!" : "Copy हिंदी"}
                </Button>
                {enInput && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEnInput("");
                      setHiOutput("");
                    }}
                    className="h-9 bg-white"
                  >
                    Clear
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHindiHelper(false)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Simple Split Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[390px_1fr] min-h-0">
          {/* Left: Minimal Single-Screen Hindi Form */}
          <aside className="bg-white border-r border-slate-200 lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14 overflow-y-auto p-4 space-y-4">
            {/* Step 1: Template Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-hindi text-xs font-bold text-slate-700">
                  1. डिज़ाइन चुनें
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-blue-600 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> रीसेट
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SHOK_TEMPLATES.map((tpl) => {
                  const active = style.templateSlug === tpl.slug;
                  return (
                    <button
                      key={tpl.slug}
                      type="button"
                      onClick={() => handleTemplateSelect(tpl.slug)}
                      className={`text-left rounded-xl border p-2.5 transition cursor-pointer ${
                        active
                          ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <p className="font-hindi text-xs font-bold text-slate-900 leading-tight">
                        {tpl.name}
                      </p>
                      <p className="font-hindi text-[10px] text-slate-500 mt-0.5 leading-snug">
                        {tpl.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Essential Fields Only */}
            <div className="space-y-3 pt-3 border-t border-slate-200">
              <h2 className="font-hindi text-xs font-bold text-slate-700">
                2. सिर्फ़ ज़रूरी जानकारी भरें
              </h2>

              <div className="grid grid-cols-[95px_1fr] gap-2">
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">संबंध</Label>
                  <Select
                    className="font-hindi h-9 text-xs"
                    value={data.relation}
                    onChange={(e) => updateData("relation", e.target.value)}
                  >
                    {RELATION_OPTIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">मृतक का नाम</Label>
                  <Input
                    className="font-hindi h-9 text-sm font-medium"
                    value={data.deceasedName}
                    onChange={(e) => updateData("deceasedName", e.target.value)}
                    placeholder="स्व. श्री ..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">स्वर्गवास की तारीख</Label>
                  <Input
                    type="date"
                    className="h-9 text-xs"
                    value={data.deathDate}
                    onChange={(e) => handleDeathDateChange(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">दिन (अपने-आप)</Label>
                  <Input
                    className="font-hindi h-9 text-xs bg-slate-50"
                    value={data.deathDay}
                    onChange={(e) => updateData("deathDay", e.target.value)}
                  />
                </div>
              </div>

              {/* Dynamic Simple Program Rows */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <Label className="font-hindi text-xs font-bold text-slate-700">
                    कार्यक्रम (दिनांक से दिन अपने-आप)
                  </Label>
                  <button
                    type="button"
                    onClick={addProgramRow}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> जोड़ें
                  </button>
                </div>

                <div className="space-y-2">
                  {data.programs.map((row) => (
                    <div
                      key={row.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-2 space-y-1.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <Input
                          className="font-hindi h-8 text-xs font-semibold flex-1 bg-white"
                          placeholder="कार्यक्रम (दशगात्र / ब्रह्मभोज)"
                          value={row.name}
                          onChange={(e) => handleProgramChange(row.id, "name", e.target.value)}
                        />
                        <Input
                          type="date"
                          className="h-8 text-[11px] w-[124px] bg-white px-2"
                          value={row.date}
                          onChange={(e) => handleProgramChange(row.id, "date", e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => removeProgramRow(row.id)}
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-hindi text-[11px] text-slate-600 px-1 shrink-0">
                          दिन: <strong>{row.day || "—"}</strong>
                        </span>
                        <Input
                          className="font-hindi h-7 text-[11px] bg-white"
                          placeholder="समय (वैकल्पिक, जैसे दोपहर 12 बजे)"
                          value={row.time}
                          onChange={(e) => handleProgramChange(row.id, "time", e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shokakul & Sender */}
              <div className="space-y-1 pt-2">
                <Label className="font-hindi text-xs">शोकाकुल परिवार के नाम</Label>
                <Textarea
                  rows={2}
                  className="font-hindi text-xs"
                  value={data.shokakulNames}
                  onChange={(e) => updateData("shokakulNames", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">प्रेषक / भवदीय नाम</Label>
                  <Input
                    className="font-hindi h-9 text-xs font-medium"
                    value={data.senderName}
                    onChange={(e) => updateData("senderName", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">मोबाइल नंबर</Label>
                  <Input
                    className="h-9 text-xs"
                    value={data.senderMobile}
                    onChange={(e) => updateData("senderMobile", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">ग्राम / पोस्ट</Label>
                  <Input
                    className="font-hindi h-9 text-xs"
                    value={data.senderAddress}
                    onChange={(e) => updateData("senderAddress", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="font-hindi text-xs">नीचे प्रिंट नाम</Label>
                  <Input
                    className="font-hindi h-9 text-xs"
                    value={data.printedBy}
                    onChange={(e) => updateData("printedBy", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Collapsible Optional Advanced Section */}
            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full flex items-center justify-between py-2 text-xs font-semibold text-slate-600 hover:text-blue-700 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 font-hindi">
                  <Settings2 className="h-3.5 w-3.5" /> एडवांस सेटिंग (ज़रूरत हो तभी खोलें)
                </span>
                {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showAdvanced && (
                <div className="space-y-3 pt-2 pb-4">
                  <div className="flex items-center justify-between">
                    <span className="font-hindi text-xs text-slate-700">श्री/श्रीमती खाली जगह दिखाएँ</span>
                    <Switch
                      checked={data.showAddressBlank}
                      onCheckedChange={(v) => updateData("showAddressBlank", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-hindi text-xs text-slate-700">नीचे प्रिंट नाम दिखाएँ</span>
                    <Switch
                      checked={style.showPrintedBy}
                      onCheckedChange={(v) => updateStyle("showPrintedBy", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-hindi text-xs text-slate-700">काटने की डॉटेड लाइन</span>
                    <Switch
                      checked={style.showCutMarks}
                      onCheckedChange={(v) => updateStyle("showCutMarks", v)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="font-hindi text-xs">हिंदी फ़ॉन्ट</Label>
                      <Select
                        className="h-8 text-xs"
                        value={style.fontFamily}
                        onChange={(e) => updateStyle("fontFamily", e.target.value as ShokFontFamily)}
                      >
                        <option value="noto">Noto Devanagari</option>
                        <option value="mangal">Mangal</option>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="font-hindi text-xs">
                        अक्षर साइज़ ({Math.round(style.fontScale * 100)}%)
                      </Label>
                      <input
                        type="range"
                        min={0.8}
                        max={1.2}
                        step={0.05}
                        value={style.fontScale}
                        onChange={(e) => updateStyle("fontScale", Number(e.target.value))}
                        className="w-full mt-2 accent-blue-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="font-hindi text-xs">कस्टम संदेश (खाली = अपने-आप)</Label>
                    <Textarea
                      rows={2}
                      className="font-hindi text-xs"
                      placeholder="अगर अपनी अलग लाइन लिखनी हो..."
                      value={data.customOpening}
                      onChange={(e) => updateData("customOpening", e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="font-hindi text-xs">फोटो जोड़ें (वैकल्पिक)</Label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)}
                      className="block w-full text-[11px] text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-blue-700"
                    />
                    {data.portraitImageUrl && (
                      <button
                        type="button"
                        onClick={() => updateData("portraitImageUrl", "")}
                        className="text-[11px] text-red-600 hover:underline cursor-pointer"
                      >
                        फोटो हटाएँ
                      </button>
                    )}
                  </div>

                  <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-2.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-800">
                      <Languages className="h-3.5 w-3.5" /> Kruti Dev → Unicode
                    </div>
                    <Textarea
                      rows={2}
                      value={krutiInput}
                      onChange={(e) => setKrutiInput(e.target.value)}
                      placeholder="Kruti Dev टेक्स्ट पेस्ट करें..."
                      className="text-[11px] bg-white"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-[11px]"
                        onClick={() => setKrutiOutput(krutiDevToUnicode(krutiInput))}
                      >
                        Convert
                      </Button>
                      {krutiOutput && (
                        <Button
                          size="sm"
                          className="h-7 text-[11px]"
                          onClick={() => {
                            updateData("customOpening", krutiOutput);
                            toast.success("संदेश में लग गया!");
                          }}
                        >
                          संदेश में लगाएँ
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Right: Exact A4 Landscape Live Preview (297 x 210 mm) */}
          <main className="flex flex-col items-center p-4 lg:p-6 overflow-auto">
            <div className="w-full max-w-[1000px] flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900">A4 Landscape (297 × 210 mm)</strong> •{" "}
                {cardsPerPage} Card{cardsPerPage > 1 ? "s" : ""}/Page
                {cardsPerPage === 4 ? " (2×2 ग्रिड)" : ""}
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.08).toFixed(2)))}
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-medium text-slate-700 w-10 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1, +(z + 0.08).toFixed(2)))}
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              style={{
                width: `calc(297mm * ${zoom})`,
                height: `calc(210mm * ${zoom})`,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                  boxShadow: "0 18px 45px rgba(15, 23, 42, 0.14)",
                }}
              >
                <ShokA4Sheet data={data} style={style} cardsPerPage={cardsPerPage} />
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-slate-500">
              प्रिंट सेटिंग: Paper = <strong>A4</strong>, Layout = <strong>Landscape</strong>,
              Margins = <strong>None</strong>, Scale = <strong>100%</strong>
            </p>
          </main>
        </div>
      </div>

      {/* True 100% Actual-Size A4 Landscape Print Root */}
      <div className="hidden print:block print-only-root">
        <ShokA4Sheet data={data} style={style} cardsPerPage={cardsPerPage} />
      </div>
    </>
  );
}
