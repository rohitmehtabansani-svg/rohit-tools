"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Label, Select } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

const PHOTO_SIZES = {
  "35x45": { label: "India Passport (35 × 45 mm)", w: 35, h: 45 },
  "35x35": { label: "Square Stamp (35 × 35 mm)", w: 35, h: 35 },
  "51x51": { label: "US Visa (51 × 51 mm / 2×2\")", w: 51, h: 51 },
} as const;

type SizeKey = keyof typeof PHOTO_SIZES;
type PaperKey = "a4" | "4x6";

export function PassportPhotoStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [sizeKey, setSizeKey] = useState<SizeKey>("35x45");
  const [paper, setPaper] = useState<PaperKey>("a4");
  const [copies, setCopies] = useState(12);
  const [gapMm, setGapMm] = useState(3);
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(105);
  const [showBorder, setShowBorder] = useState(true);

  const handleUpload = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid image");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setPhotoUrl(r.result);
    r.readAsDataURL(file);
  };

  const sz = PHOTO_SIZES[sizeKey];
  const sheetW = paper === "a4" ? 210 : 152.4;
  const sheetH = paper === "a4" ? 297 : 101.6;

  const renderSheet = () => (
    <div
      className="a4-print-sheet bg-white box-border flex flex-wrap content-start justify-center"
      style={{
        width: `${sheetW}mm`,
        height: `${sheetH}mm`,
        padding: paper === "a4" ? "8mm" : "4mm",
        gap: `${gapMm}mm`,
      }}
    >
      {Array.from({ length: copies }).map((_, idx) => (
        <div
          key={idx}
          style={{
            width: `${sz.w}mm`,
            height: `${sz.h}mm`,
            overflow: "hidden",
            border: showBorder ? "0.25mm solid #0f172a" : "none",
            background: "#f8fafc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt="Passport"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: `brightness(${brightness}%) contrast(${contrast}%)`,
              }}
            />
          ) : (
            <span className="text-[8px] text-slate-400">
              {sz.w}×{sz.h}mm
            </span>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: ${paper === "a4" ? "A4 portrait" : "152.4mm 101.6mm"} !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet {
          width: ${sheetW}mm !important;
          height: ${sheetH}mm !important;
        }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader
          title="Passport Photo Maker"
          subtitle="Exact mm Passport Sheet (A4 & 4×6 Inch)"
          isAuthenticated={isAuthenticated}
          onPrint={() => window.print()}
          showHindiHelperButton={false}
        />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[360px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-4 overflow-y-auto">
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 p-5 cursor-pointer hover:bg-blue-50 transition">
              <Upload className="h-6 w-6 text-blue-600 mb-1.5" />
              <span className="text-xs font-semibold text-blue-800">Upload Photo</span>
              <span className="text-[11px] text-slate-500">JPG / PNG / WebP (max 5 MB)</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
            </label>

            <div>
              <Label className="text-xs">Photo Size</Label>
              <Select className="h-9 text-xs mt-1" value={sizeKey} onChange={(e) => setSizeKey(e.target.value as SizeKey)}>
                {(Object.keys(PHOTO_SIZES) as SizeKey[]).map((k) => (
                  <option key={k} value={k}>{PHOTO_SIZES[k].label}</option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Paper Size</Label>
                <Select className="h-9 text-xs mt-1" value={paper} onChange={(e) => {
                  const p = e.target.value as PaperKey;
                  setPaper(p);
                  setCopies(p === "4x6" ? 8 : 12);
                }}>
                  <option value="a4">A4 Sheet</option>
                  <option value="4x6">4×6 Photo Paper</option>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Copies</Label>
                <Select className="h-9 text-xs mt-1" value={String(copies)} onChange={(e) => setCopies(Number(e.target.value))}>
                  {[4, 6, 8, 12, 16, 20, 24, 30, 36].map((n) => (
                    <option key={n} value={n}>{n} Photos</option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1"><span>Cut Gap</span><span>{gapMm} mm</span></div>
              <input type="range" min={1} max={6} step={0.5} value={gapMm} onChange={(e) => setGapMm(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1"><span>Brightness</span><span>{brightness}%</span></div>
              <input type="range" min={70} max={140} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1"><span>Contrast</span><span>{contrast}%</span></div>
              <input type="range" min={70} max={140} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-700">Thin Cut Border</span>
              <Switch checked={showBorder} onCheckedChange={setShowBorder} />
            </div>
          </aside>

          <main className="p-6 flex flex-col items-center overflow-auto">
            <p className="text-xs text-slate-600 mb-3">
              <strong>{paper === "a4" ? "A4 (210×297 mm)" : "4×6 Inch"}</strong> • {copies} Photos ({sz.w}×{sz.h} mm each)
            </p>
            <div style={{ width: `calc(${sheetW}mm * ${paper === "a4" ? 0.62 : 1})`, height: `calc(${sheetH}mm * ${paper === "a4" ? 0.62 : 1})`, flexShrink: 0 }}>
              <div style={{ transform: `scale(${paper === "a4" ? 0.62 : 1})`, transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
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
