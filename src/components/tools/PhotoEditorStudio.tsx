"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Download, FlipHorizontal, RotateCcw, RotateCw, Upload } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { validateImageUpload } from "@/lib/security/upload";

export function PhotoEditorStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [imageSrc, setImageSrc] = useState("");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [targetWidth, setTargetWidth] = useState(0);
  const [targetHeight, setTargetHeight] = useState(0);
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const [quality, setQuality] = useState(0.85);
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
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipX ? -1 : 1, 1);
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%)`;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();

    canvas.toBlob(
      (blob) => {
        if (blob) setOutputSizeKb(Math.round(blob.size / 1024));
      },
      format,
      quality
    );
  }, [imageSrc, brightness, contrast, saturate, grayscale, rotation, flipX, targetWidth, targetHeight, format, quality]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `rohit-tools-edited.${format === "image/png" ? "png" : "jpg"}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`Downloaded (${Math.round(blob.size / 1024)} KB)`);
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
    setRotation(0);
    setFlipX(false);
    setQuality(0.85);
    if (imgRef.current) {
      setTargetWidth(imgRef.current.naturalWidth);
      setTargetHeight(imgRef.current.naturalHeight);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <StudioHeader
        title="Photo Editing Tools"
        subtitle="100% Local Browser Editor • Resize, Compress, Filters & Rotate"
        isAuthenticated={isAuthenticated}
        showHindiHelperButton={false}
      >
        <Button size="sm" onClick={handleDownload} disabled={!imageSrc}>
          <Download className="h-3.5 w-3.5" /> Download {outputSizeKb ? `(${outputSizeKb} KB)` : ""}
        </Button>
      </StudioHeader>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[360px_1fr]">
        <aside className="bg-white border-r border-slate-200 p-4 space-y-4 overflow-y-auto">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 p-4 cursor-pointer hover:bg-blue-50">
            <Upload className="h-5 w-5 text-blue-600 mb-1" />
            <span className="text-xs font-semibold text-blue-800">Upload Image</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
          </label>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => setRotation((r) => (r + 90) % 360)}>
              <RotateCw className="h-3.5 w-3.5" /> Rotate 90°
            </Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={() => setFlipX((f) => !f)}>
              <FlipHorizontal className="h-3.5 w-3.5" /> Flip
            </Button>
            <Button variant="outline" size="sm" onClick={resetAll} title="Reset">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="space-y-2.5">
            <div><div className="flex justify-between text-xs"><span>Brightness</span><span>{brightness}%</span></div><input type="range" min={30} max={180} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-xs"><span>Contrast</span><span>{contrast}%</span></div><input type="range" min={30} max={180} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-xs"><span>Saturation</span><span>{saturate}%</span></div><input type="range" min={0} max={200} value={saturate} onChange={(e) => setSaturate(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            <div><div className="flex justify-between text-xs"><span>Black & White</span><span>{grayscale}%</span></div><input type="range" min={0} max={100} value={grayscale} onChange={(e) => setGrayscale(Number(e.target.value))} className="w-full accent-blue-600" /></div>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <Label className="text-xs font-bold">Resize (Govt Form Ready)</Label>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-[11px]">Width (px)</Label><Input type="number" className="h-8 text-xs mt-1" value={targetWidth || ""} onChange={(e) => setTargetWidth(Number(e.target.value))} /></div>
              <div><Label className="text-[11px]">Height (px)</Label><Input type="number" className="h-8 text-xs mt-1" value={targetHeight || ""} onChange={(e) => setTargetHeight(Number(e.target.value))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-[11px]">Format</Label>
                <Select className="h-8 text-xs mt-1" value={format} onChange={(e) => setFormat(e.target.value as "image/jpeg" | "image/png")}>
                  <option value="image/jpeg">JPG (Small KB)</option>
                  <option value="image/png">PNG (Lossless)</option>
                </Select>
              </div>
              <div>
                <Label className="text-[11px]">Quality ({Math.round(quality * 100)}%)</Label>
                <input type="range" min={0.2} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-blue-600 mt-2" />
              </div>
            </div>
            {outputSizeKb !== null && (
              <p className="text-xs font-semibold text-emerald-700">Estimated Output Size: {outputSizeKb} KB</p>
            )}
          </div>
        </aside>

        <main className="p-6 flex items-center justify-center overflow-auto">
          {imageSrc ? (
            <canvas ref={canvasRef} className="max-w-full max-h-[78vh] rounded-lg shadow-lg bg-white" />
          ) : (
            <div className="text-center text-slate-500 space-y-2">
              <p className="text-sm font-medium">Upload any photo to start editing</p>
              <p className="text-xs">100% processed inside your browser — nothing leaves your device.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
