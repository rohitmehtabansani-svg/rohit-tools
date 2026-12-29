"use client";

import React, { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { toast } from "sonner";
import { Download, FileImage, Files, Loader2, RotateCw, Scissors } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";

type PdfMode = "merge" | "images-to-pdf" | "split" | "rotate";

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
  const [busy, setBusy] = useState(false);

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
        toast.success(`Merged ${files.length} PDF files!`);
      } else if (mode === "images-to-pdf") {
        const doc = await PDFDocument.create();
        for (const f of files) {
          const buf = await f.arrayBuffer();
          const img = f.type === "image/png" ? await doc.embedPng(buf) : await doc.embedJpg(buf);
          const page = doc.addPage([595.28, 841.89]); // Exact A4 Portrait
          const margin = 20;
          const maxW = 595.28 - margin * 2;
          const maxH = 841.89 - margin * 2;
          const ratio = Math.min(maxW / img.width, maxH / img.height);
          const w = img.width * ratio;
          const h = img.height * ratio;
          page.drawImage(img, {
            x: (595.28 - w) / 2,
            y: (841.89 - h) / 2,
            width: w,
            height: h,
          });
        }
        downloadBytes(await doc.save(), "rohit-tools-images.pdf");
        toast.success("Images converted to A4 PDF!");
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
        toast.success(`Rotated all pages by ${rotateDeg}°!`);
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
        title="PDF Tools Suite"
        subtitle="100% Free Local Processing (Merge • Images to PDF • Split • Rotate)"
        isAuthenticated={isAuthenticated}
        showHindiHelperButton={false}
      />

      <main className="mx-auto max-w-3xl w-full px-4 py-10 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: "merge", label: "Merge PDFs", icon: Files },
            { id: "images-to-pdf", label: "Image → PDF", icon: FileImage },
            { id: "split", label: "Extract Pages", icon: Scissors },
            { id: "rotate", label: "Rotate PDF", icon: RotateCw },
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
                className={`rounded-xl border p-4 flex flex-col items-center gap-2 text-xs font-semibold transition cursor-pointer ${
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
                  ? "Select 2 or more PDF files"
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
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-1">
              <div className="font-semibold">Selected ({files.length}):</div>
              {files.map((f, i) => (
                <div key={`${f.name}-${i}`} className="truncate">
                  {i + 1}. {f.name} ({Math.round(f.size / 1024)} KB)
                </div>
              ))}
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
                  <Button
                    key={d}
                    type="button"
                    size="sm"
                    variant={rotateDeg === d ? "default" : "outline"}
                    onClick={() => setRotateDeg(d)}
                  >
                    {d}°
                  </Button>
                ))}
              </div>
            </div>
          )}

          <Button onClick={handleRun} disabled={busy || files.length === 0} className="w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Process & Download PDF
          </Button>

          <p className="text-[11px] text-slate-500 text-center">
            Privacy-first: Your files are processed entirely inside your browser and are never uploaded to any server.
          </p>
        </Card>
      </main>
    </div>
  );
}
