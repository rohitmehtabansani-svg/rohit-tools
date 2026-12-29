"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

const PHOTO_SIZES = {
  "35x45": { label: "India Passport (35 × 45 mm)", w: 35, h: 45 },
  "35x35": { label: "Square Stamp (35 × 35 mm)", w: 35, h: 35 },
  "51x51": { label: "US Visa (51 × 51 mm / 2×2\")", w: 51, h: 51 },
  "25x30": { label: "Mini Stamp (25 × 30 mm)", w: 25, h: 30 },
} as const;

type SizeKey = keyof typeof PHOTO_SIZES;
type PaperKey = "a4" | "4x6";

export function PassportPhotoStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [sizeKey, setSizeKey] = useState<SizeKey>("35x45");
  const [paper, setPaper] = useState<PaperKey>("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [copies, setCopies] = useState(12);
  const [gapMm, setGapMm] = useState(3);
  const [zoomImg, setZoomImg] = useState(1);
  const [panX, setPanX] = useState(50);
  const [panY, setPanY] = useState(35);
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(105);
  const [grayscale, setGrayscale] = useState(false);
  const [showBorder, setShowBorder] = useState(true);
  const [borderColor, setBorderColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState("");
  const [showNameDate, setShowNameDate] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleUpload = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid image");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setPhotoUrl(r.result);
    r.readAsDataURL(file);
  };

  const sz = PHOTO_SIZES[sizeKey];
  const baseW = paper === "a4" ? 210 : 152.4;
  const baseH = paper === "a4" ? 297 : 101.6;
  const sheetW = orientation === "landscape" ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
  const sheetH = orientation === "landscape" ? Math.min(baseW, baseH) : Math.max(baseW, baseH);

  // High-res 300 DPI PNG sheet download using HTML5 Canvas
  const handleDownloadPng = async () => {
    if (!photoUrl) {
      toast.error("Please upload a photo first.");
      return;
    }
    setDownloading(true);
    try {
      const pxPerMm = 11.811; // 300 DPI
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(sheetW * pxPerMm);
      canvas.height = Math.round(sheetH * pxPerMm);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = photoUrl;
      });

      const padPx = (paper === "a4" ? 8 : 4) * pxPerMm;
      const gapPx = gapMm * pxPerMm;
      const wPx = sz.w * pxPerMm;
      const hPx = sz.h * pxPerMm;
      const cols = Math.max(1, Math.floor((canvas.width - padPx * 2 + gapPx) / (wPx + gapPx)));
      const gridW = cols * wPx + (cols - 1) * gapPx;
      const startX = (canvas.width - gridW) / 2;

      for (let i = 0; i < copies; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = startX + col * (wPx + gapPx);
        const y = padPx + row * (hPx + gapPx);
        if (y + hPx > canvas.height - padPx / 2) break;

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, wPx, hPx);
        ctx.clip();

        ctx.fillStyle = bgColor;
        ctx.fillRect(x, y, wPx, hPx);

        const stampH = showNameDate && (stampName || stampDate) ? hPx * 0.17 : 0;
        const drawH = hPx - stampH;

        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? " grayscale(100%)" : ""}`;
        const coverScale = Math.max(wPx / img.naturalWidth, drawH / img.naturalHeight) * zoomImg;
        const sw = img.naturalWidth * coverScale;
        const sh = img.naturalHeight * coverScale;
        const dx = x + (wPx - sw) * (panX / 100);
        const dy = y + (drawH - sh) * (panY / 100);
        ctx.drawImage(img, dx, dy, sw, sh);
        ctx.filter = "none";

        if (stampH > 0) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x, y + drawH, wPx, stampH);
          ctx.fillStyle = "#000000";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(wPx * 0.08)}px sans-serif`;
          if (stampName) ctx.fillText(stampName.toUpperCase(), x + wPx / 2, y + drawH + stampH * 0.45);
          ctx.font = `${Math.round(wPx * 0.072)}px sans-serif`;
          if (stampDate) ctx.fillText(stampDate, x + wPx / 2, y + drawH + stampH * 0.85);
        }

        ctx.restore();

        if (showBorder) {
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, wPx, hPx);
        }
      }

      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `passport-${copies}-sheet-${paper}.png`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("300 DPI PNG Sheet downloaded!");
      }
    } finally {
      setDownloading(false);
    }
  };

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
            border: showBorder ? `0.25mm solid ${borderColor}` : "none",
            background: bgColor,
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            boxSizing: "border-box",
          }}
        >
          <div style={{ flex: 1, overflow: "hidden", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt="Passport"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: `${panX}% ${panY}%`,
                  transform: `scale(${zoomImg})`,
                  transformOrigin: `${panX}% ${panY}%`,
                  filter: `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? " grayscale(100%)" : ""}`,
                }}
              />
            ) : (
              <span className="text-[8px] text-slate-400">{sz.w}×{sz.h}mm</span>
            )}
          </div>
          {showNameDate && (stampName || stampDate) && (
            <div className="bg-white text-black text-center shrink-0 leading-tight py-[0.6mm] border-t border-slate-200">
              {stampName && <div className="font-bold uppercase truncate px-0.5" style={{ fontSize: "5.2pt" }}>{stampName}</div>}
              {stampDate && <div style={{ fontSize: "4.8pt" }}>{stampDate}</div>}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const previewScale = paper === "a4" ? (orientation === "landscape" ? 0.56 : 0.6) : 0.95;

  return (
    <>
      <style media="print">{`
        @page { size: ${sheetW}mm ${sheetH}mm !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet {
          width: ${sheetW}mm !important;
          height: ${sheetH}mm !important;
        }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader
          title="Passport Photo Maker Pro"
          subtitle="Crop/Pan • Name+Date Stamp • 300 DPI PNG Sheet & Exact Print"
          isAuthenticated={isAuthenticated}
          onPrint={() => window.print()}
          showHindiHelperButton={false}
        >
          <Button variant="outline" size="sm" onClick={handleDownloadPng} disabled={!photoUrl || downloading}>
            <Download className="h-3.5 w-3.5" /> 300 DPI PNG
          </Button>
        </StudioHeader>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[370px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3.5 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 p-4 cursor-pointer hover:bg-blue-50 transition">
              <Upload className="h-5 w-5 text-blue-600 mb-1" />
              <span className="text-xs font-semibold text-blue-800">Upload Photo</span>
              <span className="text-[10px] text-slate-500">JPG / PNG / WebP (max 5 MB)</span>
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

            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-[11px]">Paper</Label>
                <Select className="h-8 text-xs mt-1" value={paper} onChange={(e) => {
                  const p = e.target.value as PaperKey;
                  setPaper(p);
                  setCopies(p === "4x6" ? 8 : 12);
                }}>
                  <option value="a4">A4</option>
                  <option value="4x6">4×6&quot;</option>
                </Select>
              </div>
              <div>
                <Label className="text-[11px]">Layout</Label>
                <Select className="h-8 text-xs mt-1" value={orientation} onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </Select>
              </div>
              <div>
                <Label className="text-[11px]">Copies</Label>
                <Select className="h-8 text-xs mt-1" value={String(copies)} onChange={(e) => setCopies(Number(e.target.value))}>
                  {[4, 6, 8, 12, 16, 20, 24, 30, 36, 42].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700">Crop & Position</div>
              <div><div className="flex justify-between text-[11px]"><span>Zoom</span><span>{Math.round(zoomImg * 100)}%</span></div><input type="range" min={1} max={2.5} step={0.05} value={zoomImg} onChange={(e) => setZoomImg(Number(e.target.value))} className="w-full accent-blue-600" /></div>
              <div><div className="flex justify-between text-[11px]"><span>Horizontal (Left/Right)</span><span>{panX}%</span></div><input type="range" min={0} max={100} value={panX} onChange={(e) => setPanX(Number(e.target.value))} className="w-full accent-blue-600" /></div>
              <div><div className="flex justify-between text-[11px]"><span>Vertical (Up/Down)</span><span>{panY}%</span></div><input type="range" min={0} max={100} value={panY} onChange={(e) => setPanY(Number(e.target.value))} className="w-full accent-blue-600" /></div>
              <div><div className="flex justify-between text-[11px]"><span>Cut Gap</span><span>{gapMm} mm</span></div><input type="range" min={1} max={6} step={0.5} value={gapMm} onChange={(e) => setGapMm(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700">Light & Color</div>
              <div><div className="flex justify-between text-[11px]"><span>Brightness</span><span>{brightness}%</span></div><input type="range" min={70} max={140} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-blue-600" /></div>
              <div><div className="flex justify-between text-[11px]"><span>Contrast</span><span>{contrast}%</span></div><input type="range" min={70} max={140} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-blue-600" /></div>
              <div className="flex items-center justify-between"><span className="text-xs text-slate-700">B&W Mode</span><Switch checked={grayscale} onCheckedChange={setGrayscale} /></div>
              <div className="flex items-center justify-between"><span className="text-xs text-slate-700">Cut Border</span><Switch checked={showBorder} onCheckedChange={setShowBorder} /></div>
              <div className="flex items-center gap-3">
                <label className="text-[11px] flex items-center gap-1.5">Border <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="h-6 w-7 cursor-pointer" /></label>
                <label className="text-[11px] flex items-center gap-1.5">BG <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-6 w-7 cursor-pointer" /></label>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Name + Date Stamp (SSC/Exam)</span>
                <Switch checked={showNameDate} onCheckedChange={setShowNameDate} />
              </div>
              {showNameDate && (
                <div className="grid grid-cols-2 gap-2">
                  <Input className="h-8 text-xs" placeholder="NAME" value={stampName} onChange={(e) => setStampName(e.target.value)} />
                  <Input className="h-8 text-xs" placeholder="29/12/2026" value={stampDate} onChange={(e) => setStampDate(e.target.value)} />
                </div>
              )}
            </div>
          </aside>

          <main className="p-6 flex flex-col items-center overflow-auto">
            <p className="text-xs text-slate-600 mb-3">
              <strong>{sheetW} × {sheetH} mm</strong> • {copies} Photos ({sz.w}×{sz.h} mm)
            </p>
            <div style={{ width: `calc(${sheetW}mm * ${previewScale})`, height: `calc(${sheetH}mm * ${previewScale})`, flexShrink: 0 }}>
              <div style={{ transform: `scale(${previewScale})`, transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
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
