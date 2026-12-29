"use client";

import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { Download, RotateCcw } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";

export function SignatureStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [inkColor, setInkColor] = useState("#0b326c");
  const [lineWidth, setLineWidth] = useState(3);
  const [typedName, setTypedName] = useState("");

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    drawingRef.current = true;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx?.clearRect(0, 0, c.width, c.height);
  };

  const drawTypedSignature = () => {
    if (!typedName.trim()) return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = inkColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 64px Georgia, serif";
    ctx.fillText(typedName.trim(), c.width / 2, c.height / 2);
  };

  const downloadPng = (transparent: boolean, govtSize: boolean) => {
    const src = canvasRef.current;
    if (!src) return;
    const out = document.createElement("canvas");
    out.width = govtSize ? 140 : src.width;
    out.height = govtSize ? 60 : src.height;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    if (!transparent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, out.width, out.height);
    }
    ctx.drawImage(src, 0, 0, out.width, out.height);
    out.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = govtSize ? "signature-govt-140x60.jpg" : "signature-transparent.png";
        a.click();
        URL.revokeObjectURL(url);
        toast.success(govtSize ? "Govt 140×60 Signature downloaded!" : "Transparent Signature PNG downloaded!");
      },
      govtSize ? "image/jpeg" : "image/png",
      0.92
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <StudioHeader title="Digital Signature Maker" subtitle="Draw or Type • Transparent PNG • Govt Form 140×60 px JPG" isAuthenticated={isAuthenticated} showHindiHelperButton={false} />

      <main className="mx-auto max-w-3xl w-full p-4 sm:p-6 space-y-5">
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-700">Ink Color:</span>
              {["#0b326c", "#0f172a", "#065f46", "#991b1b"].map((col) => (
                <button key={col} type="button" onClick={() => setInkColor(col)} className={`h-7 w-7 rounded-full border-2 cursor-pointer ${inkColor === col ? "border-blue-500 scale-110" : "border-slate-200"}`} style={{ background: col }} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs">Pen Size ({lineWidth})</Label>
              <input type="range" min={1} max={7} value={lineWidth} onChange={(e) => setLineWidth(Number(e.target.value))} className="w-24 accent-blue-600" />
            </div>
            <Button variant="outline" size="sm" onClick={clearCanvas}><RotateCcw className="h-3.5 w-3.5" /> Clear</Button>
          </div>

          <canvas
            ref={canvasRef}
            width={640}
            height={220}
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={moveDraw}
            onTouchEnd={endDraw}
            className="w-full h-52 rounded-xl border-2 border-dashed border-slate-300 bg-white cursor-crosshair touch-none"
          />

          <div className="flex flex-col sm:flex-row gap-2">
            <Input value={typedName} onChange={(e) => setTypedName(e.target.value)} placeholder="OR type your name for stylish signature..." className="flex-1" />
            <Button variant="outline" onClick={drawTypedSignature} disabled={!typedName.trim()}>Generate Style</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Button onClick={() => downloadPng(true, false)}>
              <Download className="h-4 w-4" /> Transparent PNG (for Cards/Docs)
            </Button>
            <Button variant="outline" onClick={() => downloadPng(false, true)}>
              <Download className="h-4 w-4" /> Govt Form JPG (140 × 60 px)
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
