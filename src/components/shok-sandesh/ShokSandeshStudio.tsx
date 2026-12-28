"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  ArrowLeft,
  Download,
  FileText,
  ImagePlus,
  Languages,
  LayoutTemplate,
  Loader2,
  Palette,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_SHOK_DATA, DEFAULT_SHOK_STYLE } from "@/lib/shok-sandesh/defaults";
import { getHindiWeekday } from "@/lib/shok-sandesh/dates";
import { krutiDevToUnicode } from "@/lib/shok-sandesh/krutidev";
import { SHOK_TEMPLATES } from "@/lib/shok-sandesh/templates";
import { validateImageUpload } from "@/lib/security/upload";
import type {
  CardsPerPage,
  ProgramRow,
  ShokBorderStyle,
  ShokFontFamily,
  ShokSandeshData,
  ShokSandeshStyle,
  ShokTextAlign,
} from "@/lib/shok-sandesh/types";
import { ShokA4Sheet } from "./ShokCardCanvas";

type EditorTab = "content" | "templates" | "style" | "media";

const COLOR_PRESETS = [
  { label: "Slate Black", value: "#1e293b" },
  { label: "Classic Ink", value: "#0f172a" },
  { label: "Royal Blue", value: "#1e3a8a" },
  { label: "Solemn Brown", value: "#3b2f2f" },
  { label: "Deep Maroon", value: "#5b1e24" },
];

const BG_PRESETS = [
  { label: "Pure White", value: "#ffffff" },
  { label: "Warm Ivory", value: "#fffdf7" },
  { label: "Soft Cream", value: "#fffefb" },
  { label: "Cool Paper", value: "#f8fafc" },
];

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
    initialProject?.title ?? "शोक संदेश प्रोजेक्ट"
  );
  const [data, setData] = useState<ShokSandeshData>(initialProject?.data ?? DEFAULT_SHOK_DATA);
  const [style, setStyle] = useState<ShokSandeshStyle>(initialProject?.style ?? DEFAULT_SHOK_STYLE);
  const [cardsPerPage, setCardsPerPage] = useState<CardsPerPage>(
    initialProject?.cardsPerPage ?? 4
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [zoom, setZoom] = useState<number>(0.62);
  const [krutiInput, setKrutiInput] = useState("");
  const [krutiOutput, setKrutiOutput] = useState("");
  const [pincodeInput, setPincodeInput] = useState("");
  const [lookingUpPin, setLookingUpPin] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSaving, startSaving] = useTransition();

  const handlePincodeLookup = async () => {
    const pin = pincodeInput.replace(/\D/g, "");
    if (pin.length !== 6) {
      toast.error("Enter a valid 6-digit Indian pincode.");
      return;
    }
    setLookingUpPin(true);
    try {
      const res = await fetch(`/api/utils/pincode?pin=${pin}`);
      const payload = await res.json();
      if (!res.ok) {
        toast.error(payload.error || "Pincode not found");
        return;
      }
      const firstOffice = payload.postOffices?.[0]?.name ?? "";
      updateData(
        "villageAddress",
        `पोस्ट - ${firstOffice}, जिला - ${payload.district}, ${payload.state} - ${payload.pincode}`
      );
      toast.success(`Address filled from India Post API (${payload.district}, ${payload.state})`);
    } catch {
      toast.error("Could not fetch pincode details right now.");
    } finally {
      setLookingUpPin(false);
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
    if (data.programs.length >= 10) {
      toast.error("Maximum 10 ceremony rows allowed to prevent A4 overflow.");
      return;
    }
    const id = `prog-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      programs: [...prev.programs, { id, name: "", date: "", day: "", time: "", venue: "" }],
    }));
  };

  const removeProgramRow = (id: string) => {
    setData((prev) => ({
      ...prev,
      programs: prev.programs.filter((row) => row.id !== id),
    }));
  };

  const handleTemplateSelect = (slug: ShokSandeshStyle["templateSlug"]) => {
    const tpl = SHOK_TEMPLATES.find((t) => t.slug === slug);
    if (!tpl) return;
    setStyle((prev) => ({
      ...prev,
      templateSlug: slug,
      ...tpl.defaultStyle,
    }));
    toast.success(`Template applied: ${tpl.name}`);
  };

  const handleFileUpload = (field: "portraitImageUrl" | "decorationImageUrl", file: File | null) => {
    if (!file) return;
    const validation = validateImageUpload(file);
    if (!validation.valid) {
      toast.error(validation.error ?? "Invalid image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateData(field, reader.result);
        toast.success("Image added to card");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProject = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to save and manage projects privately.");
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
            templateSlug: style.templateSlug,
            title: projectTitle.trim() || "शोक संदेश प्रोजेक्ट",
            status: "draft",
            data,
            layoutConfig: { style, cardsPerPage },
          }),
        });
        const payload = await res.json();
        if (!res.ok) {
          toast.error(payload.error || "Could not save project");
          return;
        }
        if (payload.project?.id) setProjectId(payload.project.id);
        toast.success(projectId ? "Project updated successfully!" : "Project saved to your account!");
      } catch {
        toast.error("Network error while saving project.");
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
        const err = await res.json().catch(() => ({}));
        if (res.status === 503) {
          toast.info("Using browser vector Print-to-PDF (100% A4 actual size).");
          window.print();
          return;
        }
        toast.error(err.error || "PDF generation failed. Try Direct Print → Save as PDF.");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const safeTitle = (projectTitle || "shok-sandesh")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "shok-sandesh";
      link.download = `${safeTitle}-${cardsPerPage}-per-a4.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(`Vector A4 PDF downloaded (${cardsPerPage} card${cardsPerPage > 1 ? "s" : ""}/sheet)!`);
    } catch {
      toast.error("Unable to export PDF right now. Opening direct print dialog.");
      window.print();
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleReset = () => {
    setData(DEFAULT_SHOK_DATA);
    setStyle(DEFAULT_SHOK_STYLE);
    setCardsPerPage(4);
    toast.success("Card reset to default template.");
  };

  return (
    <>
      {/* Screen Studio Interface (hidden when printing) */}
      <div className="no-print flex flex-col min-h-screen bg-slate-100">
        {/* Top Studio Toolbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={isAuthenticated ? "/dashboard" : "/services"}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              title="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <input
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="font-hindi text-sm font-semibold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none truncate max-w-[180px] sm:max-w-[260px]"
                  aria-label="Project title"
                />
                <Badge variant="success" className="hidden sm:inline-flex">
                  Free Tool
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Shok Sandesh Maker • Exact A4 Portrait (210 × 297 mm)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Cards per A4 selector */}
            <div className="hidden md:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {([1, 2, 4] as CardsPerPage[]).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setCardsPerPage(count)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                    cardsPerPage === count
                      ? "bg-white text-blue-700 shadow-sm border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {count}/A4 {count === 4 ? "(2×2)" : ""}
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
              {projectId ? "Update" : "Save"}
            </Button>

            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print A4</span>
            </Button>

            <Button size="sm" onClick={handleDownloadPdf} disabled={isExportingPdf}>
              {isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Vector PDF</span>
            </Button>
          </div>
        </header>

        {/* Main Split Studio */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[440px_1fr] xl:grid-cols-[470px_1fr] min-h-0">
          {/* Left Editor Panel */}
          <aside className="bg-white border-r border-slate-200 flex flex-col lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16 overflow-hidden">
            {/* Mobile layout bar */}
            <div className="flex md:hidden items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-100 bg-slate-50">
              <span className="text-xs font-medium text-slate-600">Cards per A4:</span>
              <div className="flex gap-1">
                {([1, 2, 4] as CardsPerPage[]).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setCardsPerPage(count)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                      cardsPerPage === count
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {count}/A4
                  </button>
                ))}
              </div>
            </div>

            {/* Editor Tabs */}
            <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/70">
              {[
                { id: "content", label: "Content", icon: FileText },
                { id: "templates", label: "Templates", icon: LayoutTemplate },
                { id: "style", label: "Style", icon: Palette },
                { id: "media", label: "Media", icon: ImagePlus },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as EditorTab)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition cursor-pointer ${
                      active
                        ? "border-blue-600 text-blue-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-5 space-y-5">
              {activeTab === "content" && (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Header & Deceased Info
                      </h2>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>शीर्षक</Label>
                        <Input
                          className="font-hindi"
                          value={data.topHeading}
                          onChange={(e) => updateData("topHeading", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>उप-शीर्षक</Label>
                        <Input
                          className="font-hindi"
                          value={data.subHeading}
                          onChange={(e) => updateData("subHeading", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label>मृतक का नाम</Label>
                      <Input
                        className="font-hindi"
                        value={data.deceasedName}
                        onChange={(e) => updateData("deceasedName", e.target.value)}
                        placeholder="स्व. श्री ..."
                      />
                    </div>

                    <div className="grid grid-cols-[120px_1fr] gap-3">
                      <div className="space-y-1.5">
                        <Label>संबंध</Label>
                        <Select
                          className="font-hindi"
                          value={data.deceasedRelationLabel}
                          onChange={(e) => updateData("deceasedRelationLabel", e.target.value)}
                        >
                          <option value="पिता/पति">पिता/पति</option>
                          <option value="पुत्र">पुत्र</option>
                          <option value="पुत्री">पुत्री</option>
                          <option value="पत्नी">पत्नी</option>
                          <option value="माता">माता</option>
                          <option value="स्व. पिता">स्व. पिता</option>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label>पिता / पति का नाम</Label>
                        <Input
                          className="font-hindi"
                          value={data.guardianName}
                          onChange={(e) => updateData("guardianName", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>उम्र</Label>
                        <Input
                          className="font-hindi"
                          value={data.age}
                          onChange={(e) => updateData("age", e.target.value)}
                          placeholder="72 वर्ष"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>मृत्यु की तारीख ({data.deathDay || "दिन स्वतः"})</Label>
                        <Input
                          type="date"
                          value={data.deathDate}
                          onChange={(e) => handleDeathDateChange(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label>गांव और पता</Label>
                      <Input
                        className="font-hindi"
                        value={data.villageAddress}
                        onChange={(e) => updateData("villageAddress", e.target.value)}
                      />
                      <div className="flex gap-2 pt-1">
                        <Input
                          value={pincodeInput}
                          onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="6-digit Pincode (Free India Post Lookup)"
                          className="h-8 text-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={handlePincodeLookup}
                          disabled={lookingUpPin || pincodeInput.length !== 6}
                          className="h-8 text-xs shrink-0"
                        >
                          {lookingUpPin ? <Loader2 className="h-3 w-3 animate-spin" /> : "Auto-Fill"}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label>मुख्य शोक संदेश</Label>
                      <Textarea
                        rows={4}
                        className="font-hindi"
                        value={data.mainMessage}
                        onChange={(e) => updateData("mainMessage", e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>समापन / श्रद्धांजलि पंक्ति</Label>
                      <Input
                        className="font-hindi"
                        value={data.closingBlessing}
                        onChange={(e) => updateData("closingBlessing", e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Dynamic Ceremony Program Rows */}
                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        कार्यक्रम विवरण ({data.programs.length})
                      </h2>
                      <Button variant="outline" size="sm" onClick={addProgramRow}>
                        <Plus className="h-3.5 w-3.5" /> Add Row
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {data.programs.map((row, index) => (
                        <div
                          key={row.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">
                              Row {index + 1}
                              {row.day ? ` • ${row.day}` : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeProgramRow(row.id)}
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                              aria-label="Remove row"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <Input
                            className="font-hindi h-9 text-xs"
                            placeholder="कार्यक्रम का नाम (उदा. ब्रह्मभोज)"
                            value={row.name}
                            onChange={(e) => handleProgramChange(row.id, "name", e.target.value)}
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              type="date"
                              className="h-9 text-xs"
                              value={row.date}
                              onChange={(e) => handleProgramChange(row.id, "date", e.target.value)}
                            />
                            <Input
                              className="font-hindi h-9 text-xs"
                              placeholder="दिन (स्वतः)"
                              value={row.day}
                              onChange={(e) => handleProgramChange(row.id, "day", e.target.value)}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              className="font-hindi h-9 text-xs"
                              placeholder="समय"
                              value={row.time}
                              onChange={(e) => handleProgramChange(row.id, "time", e.target.value)}
                            />
                            <Input
                              className="font-hindi h-9 text-xs"
                              placeholder="स्थान"
                              value={row.venue}
                              onChange={(e) => handleProgramChange(row.id, "venue", e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Family & Footer */}
                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      शोकाकुल परिवार & संपर्क
                    </h2>
                    <div className="space-y-1.5">
                      <Label>परिवार शीर्षक</Label>
                      <Input
                        className="font-hindi"
                        value={data.grievingFamilyTitle}
                        onChange={(e) => updateData("grievingFamilyTitle", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>शोकाकुल परिवार के नाम</Label>
                      <Textarea
                        rows={3}
                        className="font-hindi"
                        value={data.grievingFamilyNames}
                        onChange={(e) => updateData("grievingFamilyNames", e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>संपर्क नंबर</Label>
                        <Input
                          value={data.contactNumbers}
                          onChange={(e) => updateData("contactNumbers", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Printed By</Label>
                        <Input
                          value={data.printedBy}
                          onChange={(e) => updateData("printedBy", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "templates" && (
                <div className="space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    5 Traditional Card Templates
                  </h2>
                  <div className="space-y-2.5">
                    {SHOK_TEMPLATES.map((tpl) => {
                      const active = style.templateSlug === tpl.slug;
                      return (
                        <button
                          key={tpl.slug}
                          type="button"
                          onClick={() => handleTemplateSelect(tpl.slug)}
                          className={`w-full text-left rounded-xl border p-3.5 transition cursor-pointer ${
                            active
                              ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{tpl.name}</p>
                              <p className="font-hindi text-xs text-slate-500">{tpl.nameHi}</p>
                            </div>
                            {active && <Badge>Active</Badge>}
                          </div>
                          <p className="text-xs text-slate-600 mt-1.5">{tpl.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "style" && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label>Hindi Font</Label>
                    <Select
                      value={style.fontFamily}
                      onChange={(e) => updateStyle("fontFamily", e.target.value as ShokFontFamily)}
                    >
                      <option value="noto">Noto Sans Devanagari (Recommended Vector)</option>
                      <option value="mangal">Mangal / Nirmala UI</option>
                      <option value="krutidev">Kruti Dev Legacy Converter (Unicode Output)</option>
                    </Select>
                  </div>

                  {/* Kruti Dev Converter */}
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
                      <Languages className="h-4 w-4" /> Kruti Dev 010 → Unicode Converter
                    </div>
                    <Textarea
                      rows={2}
                      placeholder="Paste Kruti Dev text here..."
                      value={krutiInput}
                      onChange={(e) => setKrutiInput(e.target.value)}
                      className="text-xs bg-white"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const converted = krutiDevToUnicode(krutiInput);
                          setKrutiOutput(converted);
                          toast.success("Converted to Unicode Devanagari!");
                        }}
                      >
                        Convert
                      </Button>
                      {krutiOutput && (
                        <Button
                          size="sm"
                          onClick={() => {
                            updateData("mainMessage", krutiOutput);
                            toast.success("Applied to main message!");
                          }}
                        >
                          Use as Main Message
                        </Button>
                      )}
                    </div>
                    {krutiOutput && (
                      <div className="font-hindi text-xs bg-white border border-blue-200 rounded-lg p-2 text-slate-800">
                        {krutiOutput}
                      </div>
                    )}
                  </div>

                  {/* Alignment */}
                  <div className="space-y-2">
                    <Label>Text Alignment</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: "left", label: "Left", icon: AlignLeft },
                        { value: "center", label: "Center", icon: AlignCenter },
                        { value: "justify", label: "Justify", icon: AlignJustify },
                      ].map((opt) => {
                        const Icon = opt.icon;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => updateStyle("textAlign", opt.value as ShokTextAlign)}
                            className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                              style.textAlign === opt.value
                                ? "border-blue-600 bg-blue-50 text-blue-700"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" /> {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">Font Size Scale</span>
                        <span className="text-slate-500">{Math.round(style.fontScale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.75}
                        max={1.3}
                        step={0.05}
                        value={style.fontScale}
                        onChange={(e) => updateStyle("fontScale", Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">Line Spacing</span>
                        <span className="text-slate-500">{style.lineHeight.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={1.15}
                        max={1.8}
                        step={0.05}
                        value={style.lineHeight}
                        onChange={(e) => updateStyle("lineHeight", Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">Card Padding</span>
                        <span className="text-slate-500">{style.paddingMm} mm</span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={12}
                        step={0.5}
                        value={style.paddingMm}
                        onChange={(e) => updateStyle("paddingMm", Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  </div>

                  {/* Border Style & Width */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Border Style</Label>
                      <Select
                        value={style.borderStyle}
                        onChange={(e) => updateStyle("borderStyle", e.target.value as ShokBorderStyle)}
                      >
                        <option value="double">Double Line</option>
                        <option value="floral">Floral Corner</option>
                        <option value="ornate">Ornate Double</option>
                        <option value="solid">Single Solid</option>
                        <option value="none">No Border</option>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Border Width ({style.borderWidth})</Label>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={style.borderWidth}
                        onChange={(e) => updateStyle("borderWidth", Number(e.target.value))}
                        className="w-full mt-2 accent-blue-600"
                      />
                    </div>
                  </div>

                  {/* Color Presets */}
                  <div className="space-y-2">
                    <Label>Border & Accent Color</Label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_PRESETS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => updateStyle("accentColor", c.value)}
                          className={`h-8 w-8 rounded-full border-2 cursor-pointer transition ${
                            style.accentColor === c.value
                              ? "border-blue-500 scale-110"
                              : "border-slate-200"
                          }`}
                          style={{ backgroundColor: c.value }}
                          title={c.label}
                        />
                      ))}
                      <input
                        type="color"
                        value={style.accentColor}
                        onChange={(e) => updateStyle("accentColor", e.target.value)}
                        className="h-8 w-10 rounded cursor-pointer border border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Paper Background</Label>
                    <div className="flex flex-wrap gap-2">
                      {BG_PRESETS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => updateStyle("backgroundColor", c.value)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                            style.backgroundColor === c.value
                              ? "border-blue-600 ring-1 ring-blue-500"
                              : "border-slate-200"
                          }`}
                          style={{ backgroundColor: c.value }}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="space-y-3 pt-3 border-t border-slate-200">
                    {[
                      {
                        label: "Show ॐ Symbol",
                        checked: data.showOmSymbol,
                        onChange: (v: boolean) => updateData("showOmSymbol", v),
                      },
                      {
                        label: "Show Ornamental Divider",
                        checked: data.showDivider,
                        onChange: (v: boolean) => updateData("showDivider", v),
                      },
                      {
                        label: "Show Printed By Footer",
                        checked: data.showPrintedBy,
                        onChange: (v: boolean) => updateData("showPrintedBy", v),
                      },
                      {
                        label: "Show A4 Cutting Lines",
                        checked: style.showCutMarks,
                        onChange: (v: boolean) => updateStyle("showCutMarks", v),
                      },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between">
                        <span className="text-sm text-slate-700">{item.label}</span>
                        <Switch checked={item.checked} onCheckedChange={item.onChange} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "media" && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label>Portrait Photo (Optional)</Label>
                    <p className="text-xs text-slate-500">
                      Upload a respectful portrait (JPG, PNG, WebP — max 5 MB).
                    </p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleFileUpload("portraitImageUrl", e.target.files?.[0] ?? null)}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {data.portraitImageUrl && (
                      <div className="flex items-center gap-3 mt-2 p-2 rounded-lg border border-slate-200 bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={data.portraitImageUrl}
                          alt="Portrait preview"
                          className="h-14 w-12 object-cover rounded border border-slate-300"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateData("portraitImageUrl", "")}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-4 border-t border-slate-200">
                    <Label>Custom Decorative Asset / Emblem (Optional)</Label>
                    <p className="text-xs text-slate-500">
                      Add a custom lotus, diya, kalash, or family crest (PNG, SVG, WebP — max 5 MB).
                    </p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      onChange={(e) =>
                        handleFileUpload("decorationImageUrl", e.target.files?.[0] ?? null)
                      }
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {data.decorationImageUrl && (
                      <div className="flex items-center gap-3 mt-2 p-2 rounded-lg border border-slate-200 bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={data.decorationImageUrl}
                          alt="Decoration preview"
                          className="h-12 w-16 object-contain rounded border border-slate-200 bg-white p-1"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateData("decorationImageUrl", "")}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </Button>
                      </div>
                    )}
                  </div>

                  {!isAuthenticated && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                      Sign in to save projects and uploaded images permanently in your private cloud account.
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Right Live A4 Preview Canvas */}
          <main className="flex flex-col items-center p-4 sm:p-6 lg:p-8 overflow-auto">
            <div className="w-full max-w-[920px] flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">Live A4 Preview</span>
                <span>•</span>
                <span>210 × 297 mm Portrait</span>
                <span>•</span>
                <span>
                  {cardsPerPage} Card{cardsPerPage > 1 ? "s" : ""}/Page
                  {cardsPerPage === 4 ? " (2×2 Equal Grid)" : ""}
                </span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))}
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-xs font-medium text-slate-700 w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1, +(z + 0.1).toFixed(2)))}
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="flex items-start justify-center"
              style={{
                width: `calc(210mm * ${zoom})`,
                height: `calc(297mm * ${zoom})`,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                  boxShadow: "0 20px 50px rgba(15, 23, 42, 0.15)",
                  borderRadius: "2px",
                  overflow: "hidden",
                }}
              >
                <ShokA4Sheet data={data} style={style} cardsPerPage={cardsPerPage} />
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-slate-500 max-w-md">
              Tip: In the browser print dialog, set Paper Size to <strong>A4</strong>, Orientation to{" "}
              <strong>Portrait</strong>, Margins to <strong>None</strong>, and Scale to{" "}
              <strong>100%</strong> for exact physical dimensions.
            </p>
          </main>
        </div>
      </div>

      {/* True 100% Actual-Size A4 Print Root (only visible during window.print()) */}
      <div className="hidden print:block print-only-root">
        <ShokA4Sheet data={data} style={style} cardsPerPage={cardsPerPage} />
      </div>
    </>
  );
}
