"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw, Upload } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";
import { validateImageUpload } from "@/lib/security/upload";

const GOVT_PRESETS = [
  { label: "Custom / Original", w: 0, h: 0 },
  { label: "Passport (350 × 450 px)", w: 350, h: 450 },
  { label: "Govt Signature (140 × 60 px)", w: 140, h: 60 },
  { label: "PAN / Exam Photo (213 × 213 px)", w: 213, h: 213 },
  { label: "Square HD (800 × 800 px)", w: 800, h: 800 },
  { label: "YouTube Thumb (1280 × 720 px)", w: 1280, h: 720 },
  { label: "A4 Doc Scan (1240 × 1754 px)", w: 1240, h: 1754 },
] as const;

export function PhotoEditorStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [imageSrc, setImageSrc] = useState("");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [targetWidth, setTargetWidth] = useState(0);
  const [targetHeight, setTargetHeight] = useState(0);
  const [format, setFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const [quality, setQuality] = useState(0.85);
  const [maxKbTarget, setMaxKbTarget] = useState(50);
  const [addStamp, setAddStamp] = useState(false);
  const [stampText, setStampText] = useState("");
  const [outputSizeKb, setOutputSizeKb] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleUpload = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid image");
    const r = new FileReader();
    r.onload = () => {
      if (typeof r.result === "string") {
        setImageSrc(r.result);
        const im = new Image();
        im.onload = () => {
          imgRef.current = im;
          setTargetWidth(im.naturalWidth);
          setTargetHeight(im.naturalHeight);
        };
        im.src = r.result;
      }
    };
    r.readAsDataURL(file);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imageSrc) return;

    const w = targetWidth > 0 ? targetWidth : img.naturalWidth;
    const h = targetHeight > 0 ? targetHeight : img.naturalHeight;
    const swap = rotation % 180 !== 0;
    canvas.width = swap ? h : w;
    canvas.height = swap ? w : h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();

    if (addStamp && stampText.trim()) {
      const stripH = Math.max(24, Math.round(canvas.height * 0.13));
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillRect(0, canvas.height - stripH, canvas.width, stripH);
      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold ${Math.max(11, Math.round(stripH * 0.48))}px sans-serif`;
      ctx.fillText(stampText.trim(), canvas.width / 2, canvas.height - stripH / 2);
    }

    canvas.toBlob(
      (blob) => {
        if (blob) setOutputSizeKb(Math.max(1, Math.round(blob.size / 1024)));
      },
      format,
      quality
    );
  }, [imageSrc, brightness, contrast, saturate, grayscale, sepia, blur, rotation, flipX, flipY, targetWidth, targetHeight, format, quality, addStamp, stampText]);

  const handleCompressToTargetKb = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setFormat("image/jpeg");
    let bestQ = 0.92;
    let bestKb = 99999;
    for (let q = 0.92; q >= 0.1; q -= 0.06) {
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", q));
      if (!blob) continue;
      const kb = blob.size / 1024;
      bestQ = Number(q.toFixed(2));
      bestKb = Math.max(1, Math.round(kb));
      if (kb <= maxKbTarget) break;
    }
    setQuality(bestQ);
    setOutputSizeKb(bestKb);
    toast.success(`Compressed to ~${bestKb} KB (Quality: ${Math.round(bestQ * 100)}%)`);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
        a.download = `rohit-tools-edited.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`Downloaded (${Math.max(1, Math.round(blob.size / 1024))} KB)`);
      },
      format,
      quality
    );
  };

  const resetAll = () => {
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
    setGrayscale(0);
    setSepia(0);
    setBlur(0);
    setRotation(0);
    setFlipX(false);
    setFlipY(false);
    setQuality(0.85);
    setAddStamp(false);
    if (imgRef.current) {
      setTargetWidth(imgRef.current.naturalWidth);
      setTargetHeight(imgRef.current.naturalHeight);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <StudioHeader
        title="Photo Editing Tools Pro"
        subtitle="Govt Form Presets • Auto KB Compressor • Stamp • Filters • Rotate"
        isAuthenticated={isAuthenticated}
        showHindiHelperButton={false}
      >
        <Button size="sm" onClick={handleDownload} disabled={!imageSrc}>
          <Download className="h-3.5 w-3.5" /> Download {outputSizeKb ? `(${outputSizeKb} KB)` : ""}
        </Button>
      </StudioHeader>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[370px_1fr]">
        <aside className="bg-white border-r border-slate-200 p-4 space-y-3.5 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 p-4 cursor-pointer hover:bg-blue-50">
            <Upload className="h-5 w-5 text-blue-600 mb-1" />
            <span className="text-xs font-semibold text-blue-800">Upload Image</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
          </label>

          <div className="grid grid-cols-4 gap-1.5">
            <Button variant="outline" size="sm" onClick={() => setRotation((r) => (r + 90) % 360)} title="Rotate 90°">
              <RotateCw className="h-3.5 w-3.5" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setFlipX((f) => !f)} title="Flip Horizontal">
              <FlipHorizontal className="h-3.5 w-3.5" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setFlipY((f) => !f)} title="Flip Vertical">
              <FlipVertical className="h-3.5 w-3.5" />
            </Button>
            <Button variant="outline" size="sm" onClick={resetAll} title="Reset All">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <Label className="text-xs font-bold">Govt Form Size Presets</Label>
            <Select
              className="h-8 text-xs"
              onChange={(e) => {
                const p = GOVT_PRESETS[Number(e.target.value)];
                if (p && p.w > 0) {
                  setTargetWidth(p.w);
                  setTargetHeight(p.h);
                } else if (imgRef.current) {
                  setTargetWidth(imgRef.current.naturalWidth);
                  setTargetHeight(imgRef.current.naturalHeight);
                }
              }}
            >
              {GOVT_PRESETS.map((p, idx) => (
                <option key={p.label} value={idx}>{p.label}</option>
              ))}
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-[11px]">Width (px)</Label><Input type="number" className="h-8 text-xs mt-0.5" value={targetWidth || ""} onChange={(e) => setTargetWidth(Number(e.target.value))} /></div>
              <div><Label className="text-[11px]">Height (px)</Label><Input type="number" className="h-8 text-xs mt-0.5" value={targetHeight || ""} onChange={(e) => setTargetHeight(Number(e.target.value))} /></div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <Label className="text-xs font-bold">Auto-Compress to Target KB</Label>
            <div className="flex gap-2">
              <Input type="number" min={5} max={2000} className="h-8 text-xs" value={maxKbTarget} onChange={(e) => setMaxKbTarget(Number(e.target.value))} />
              <Button size="sm" variant="outline" className="h-8 text-xs shrink-0" onClick={handleCompressToTargetKb} disabled={!imageSrc}>
                Fit ≤ {maxKbTarget}KB
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Select className="h-8 text-xs" value={format} onChange={(e) => setFormat(e.target.value as "image/jpeg" | "image/png" | "image/webp")}>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </Select>
              <input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>
            {outputSizeKb !== null && (
              <p className="text-xs font-semibold text-emerald-700">Estimated Size: {outputSizeKb} KB ({Math.round(quality * 100)}% quality)</p>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-700">Filters & Color</div>
            <div><div className="flex justify-between text-[11px]"><span>Brightness</span><span>{brightness}%</span></div><input type="range" min={30} max={180} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-[11px]"><span>Contrast</span><span>{contrast}%</span></div><input type="range" min={30} max={180} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-[11px]"><span>Saturation</span><span>{saturate}%</span></div><input type="range" min={0} max={200} value={saturate} onChange={(e) => setSaturate(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-[11px]"><span>B&W / Grayscale</span><span>{grayscale}%</span></div><input type="range" min={0} max={100} value={grayscale} onChange={(e) => setGrayscale(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-[11px]"><span>Sepia</span><span>{sepia}%</span></div><input type="range" min={0} max={100} value={sepia} onChange={(e) => setSepia(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-[11px]"><span>Blur</span><span>{blur}px</span></div><input type="range" min={0} max={8} step={0.5} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full accent-blue-600" /></div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Name / Date Strip Stamp</span>
              <Switch checked={addStamp} onCheckedChange={setAddStamp} />
            </div>
            {addStamp && (
              <Input className="h-8 text-xs" placeholder="RAHUL KUMAR — 29/12/2026" value={stampText} onChange={(e) => setStampText(e.target.value)} />
            )}
          </div>
        </aside>

        <main className="p-6 flex items-center justify-center overflow-auto">
          {imageSrc ? (
            <canvas ref={canvasRef} className="max-w-full max-h-[78vh] rounded-lg shadow-lg bg-white" />
          ) : (
            <div className="text-center text-slate-500 space-y-2">
              <p className="text-sm font-medium">Upload any photo to edit, resize, stamp & compress</p>
              <p className="text-xs">100% processed locally inside your browser — private & instant.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
