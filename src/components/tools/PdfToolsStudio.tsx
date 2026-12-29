"use client";

import React, { useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileImage,
  Files,
  Hash,
  Loader2,
  RotateCw,
  Scissors,
  Stamp,
  Trash2,
} from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";

type PdfMode = "merge" | "images-to-pdf" | "split" | "rotate" | "page-numbers" | "watermark";

function downloadBytes(bytes: Uint8Array, fileName: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function parsePageRange(input: string, maxPages: number): number[] {
  const indices = new Set<number>();
  for (const part of input.split(",")) {
    const clean = part.trim();
    if (!clean) continue;
    if (clean.includes("-")) {
      const [aStr, bStr] = clean.split("-");
      const a = Math.max(1, Number(aStr));
      const b = Math.min(maxPages, Number(bStr));
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        for (let i = a; i <= b; i++) indices.add(i - 1);
      }
    } else {
      const p = Number(clean);
      if (!Number.isNaN(p) && p >= 1 && p <= maxPages) indices.add(p - 1);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export function PdfToolsStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [mode, setMode] = useState<PdfMode>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [pageRange, setPageRange] = useState("1");
  const [rotateDeg, setRotateDeg] = useState(90);
  const [watermarkText, setWatermarkText] = useState("ROHIT TOOLS");
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.2);
  const [imgOrientation, setImgOrientation] = useState<"portrait" | "landscape">("portrait");
  const [busy, setBusy] = useState(false);

  const moveFile = (idx: number, dir: -1 | 1) => {
    const next = [...files];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const handleRun = async () => {
    if (files.length === 0) {
      toast.error("Please select file(s) first.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "merge") {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const doc = await PDFDocument.load(await f.arrayBuffer());
          const copied = await merged.copyPages(doc, doc.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        downloadBytes(await merged.save(), "rohit-tools-merged.pdf");
        toast.success(`Merged ${files.length} PDF files (${merged.getPageCount()} pages)!`);
      } else if (mode === "images-to-pdf") {
        const doc = await PDFDocument.create();
        const pw = imgOrientation === "landscape" ? 841.89 : 595.28;
        const ph = imgOrientation === "landscape" ? 595.28 : 841.89;
        for (const f of files) {
          const buf = await f.arrayBuffer();
          const img = f.type === "image/png" ? await doc.embedPng(buf) : await doc.embedJpg(buf);
          const page = doc.addPage([pw, ph]);
          const margin = 20;
          const ratio = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height);
          const w = img.width * ratio;
          const h = img.height * ratio;
          page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
        downloadBytes(await doc.save(), "rohit-tools-images.pdf");
        toast.success(`Converted ${files.length} image(s) to A4 ${imgOrientation} PDF!`);
      } else if (mode === "split") {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const idxs = parsePageRange(pageRange, src.getPageCount());
        if (idxs.length === 0) {
          toast.error(`Enter valid pages between 1 and ${src.getPageCount()}.`);
          return;
        }
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, idxs);
        copied.forEach((p) => out.addPage(p));
        downloadBytes(await out.save(), "rohit-tools-extracted.pdf");
        toast.success(`Extracted ${idxs.length} page(s)!`);
      } else if (mode === "rotate") {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        for (const page of src.getPages()) {
          page.setRotation(degrees((page.getRotation().angle + rotateDeg) % 360));
        }
        downloadBytes(await src.save(), "rohit-tools-rotated.pdf");
        toast.success(`Rotated all ${src.getPageCount()} page(s) by ${rotateDeg}°!`);
      } else if (mode === "page-numbers") {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await src.embedFont(StandardFonts.HelveticaBold);
        const total = src.getPageCount();
        src.getPages().forEach((page, i) => {
          const { width } = page.getSize();
          const label = `Page ${i + 1} of ${total}`;
          const tw = font.widthOfTextAtSize(label, 9);
          page.drawText(label, {
            x: (width - tw) / 2,
            y: 16,
            size: 9,
            font,
            color: rgb(0.25, 0.25, 0.25),
          });
        });
        downloadBytes(await src.save(), "rohit-tools-numbered.pdf");
        toast.success(`Added page numbers to ${total} page(s)!`);
      } else if (mode === "watermark") {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await src.embedFont(StandardFonts.HelveticaBold);
        const text = watermarkText.trim() || "COPY";
        for (const page of src.getPages()) {
          const { width, height } = page.getSize();
          page.drawText(text, {
            x: width * 0.16,
            y: height * 0.42,
            size: Math.min(width, height) * 0.11,
            font,
            color: rgb(0.45, 0.45, 0.45),
            opacity: watermarkOpacity,
            rotate: degrees(35),
          });
        }
        downloadBytes(await src.save(), "rohit-tools-watermarked.pdf");
        toast.success("Watermark added to every page!");
      }
    } catch {
      toast.error("Could not process file. Please check the file format.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <StudioHeader
        title="PDF Tools Suite Pro"
        subtitle="Merge • Image→PDF • Split • Rotate • Page Numbers • Watermark (100% Private)"
        isAuthenticated={isAuthenticated}
        showHindiHelperButton={false}
      />

      <main className="mx-auto max-w-4xl w-full px-4 py-8 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { id: "merge", label: "Merge PDFs", icon: Files },
            { id: "images-to-pdf", label: "Image → PDF", icon: FileImage },
            { id: "split", label: "Extract Pages", icon: Scissors },
            { id: "rotate", label: "Rotate PDF", icon: RotateCw },
            { id: "page-numbers", label: "Page Numbers", icon: Hash },
            { id: "watermark", label: "Watermark", icon: Stamp },
          ].map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id as PdfMode);
                  setFiles([]);
                }}
                className={`rounded-xl border p-3.5 flex flex-col items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <Card className="p-6 space-y-4">
          <div className="space-y-1.5">
            <Label>
              {mode === "images-to-pdf"
                ? "Select JPG / PNG Images"
                : mode === "merge"
                  ? "Select 2 or more PDF files (reorder below!)"
                  : "Select PDF file"}
            </Label>
            <input
              type="file"
              accept={mode === "images-to-pdf" ? "image/jpeg,image/png" : "application/pdf"}
              multiple={mode === "merge" || mode === "images-to-pdf"}
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          {files.length > 0 && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Selected ({files.length}):</div>
              {files.map((f, i) => (
                <div key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 text-xs bg-white rounded border border-slate-200 px-2.5 py-1.5">
                  <span className="truncate">{i + 1}. {f.name} ({Math.round(f.size / 1024)} KB)</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {files.length > 1 && (
                      <>
                        <button type="button" onClick={() => moveFile(i, -1)} className="p-1 text-slate-500 hover:text-blue-600 cursor-pointer"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => moveFile(i, 1)} className="p-1 text-slate-500 hover:text-blue-600 cursor-pointer"><ArrowDown className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                    <button type="button" onClick={() => setFiles(files.filter((_, x) => x !== i))} className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {mode === "images-to-pdf" && (
            <div className="space-y-1.5">
              <Label>Page Orientation</Label>
              <Select className="h-9 text-xs" value={imgOrientation} onChange={(e) => setImgOrientation(e.target.value as "portrait" | "landscape")}>
                <option value="portrait">A4 Portrait (210 × 297 mm)</option>
                <option value="landscape">A4 Landscape (297 × 210 mm)</option>
              </Select>
            </div>
          )}

          {mode === "split" && (
            <div className="space-y-1.5">
              <Label>Pages to Extract (e.g. 1-3, 5)</Label>
              <Input value={pageRange} onChange={(e) => setPageRange(e.target.value)} placeholder="1-2, 4" />
            </div>
          )}

          {mode === "rotate" && (
            <div className="space-y-1.5">
              <Label>Rotation Angle</Label>
              <div className="flex gap-2">
                {[90, 180, 270].map((d) => (
                  <Button key={d} type="button" size="sm" variant={rotateDeg === d ? "default" : "outline"} onClick={() => setRotateDeg(d)}>
                    {d}°
                  </Button>
                ))}
              </div>
            </div>
          )}

          {mode === "watermark" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Watermark Text</Label>
                <Input value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} placeholder="CONFIDENTIAL / SHOP NAME" />
              </div>
              <div className="space-y-1.5">
                <Label>Opacity ({Math.round(watermarkOpacity * 100)}%)</Label>
                <input type="range" min={0.08} max={0.6} step={0.02} value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(Number(e.target.value))} className="w-full accent-blue-600 mt-2" />
              </div>
            </div>
          )}

          <Button onClick={handleRun} disabled={busy || files.length === 0} className="w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Process & Download PDF
          </Button>

          <p className="text-[11px] text-slate-500 text-center">
            100% Privacy-First: All files stay inside your browser — nothing is uploaded anywhere.
          </p>
        </Card>
      </main>
    </div>
  );
}
