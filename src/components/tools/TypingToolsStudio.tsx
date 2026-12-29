"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { krutiDevToUnicode } from "@/lib/shok-sandesh/krutidev";

function numberToIndianWords(num: number): string {
  if (Number.isNaN(num) || num < 0) return "";
  if (num === 0) return "Zero Rupees Only";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const convert = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return `${b[Math.floor(n / 10)]}${n % 10 ? " " + a[n % 10] : ""}`;
    if (n < 1000) return `${a[Math.floor(n / 100)]} Hundred${n % 100 ? " " + convert(n % 100) : ""}`;
    if (n < 100000) return `${convert(Math.floor(n / 1000))} Thousand${n % 1000 ? " " + convert(n % 1000) : ""}`;
    if (n < 10000000) return `${convert(Math.floor(n / 100000))} Lakh${n % 100000 ? " " + convert(n % 100000) : ""}`;
    return `${convert(Math.floor(n / 10000000))} Crore${n % 10000000 ? " " + convert(n % 10000000) : ""}`;
  };
  return `Rupees ${convert(Math.floor(num))} Only`;
}

export function TypingToolsStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [enText, setEnText] = useState("");
  const [hiText, setHiText] = useState("");
  const [krutiIn, setKrutiIn] = useState("");
  const [krutiOut, setKrutiOut] = useState("");
  const [utilText, setUtilText] = useState("");
  const [rupeeNum, setRupeeNum] = useState("1250");

  useEffect(() => {
    if (!enText.trim()) {
      setHiText("");
      return;
    }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/utils/transliterate?text=${encodeURIComponent(enText)}`);
      if (res.ok) {
        const d = await res.json();
        setHiText(d.result ?? "");
      }
    }, 300);
    return () => clearTimeout(t);
  }, [enText]);

  const copy = async (txt: string) => {
    if (!txt) return;
    await navigator.clipboard.writeText(txt);
    toast.success("Copied to clipboard!");
  };

  const words = utilText.trim() ? utilText.trim().split(/\s+/).length : 0;
  const chars = utilText.length;
  const lines = utilText ? utilText.split("\n").length : 0;
  const inWords = numberToIndianWords(Number(rupeeNum));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <StudioHeader title="Hindi & Typing Utilities" subtitle="EN→Hindi • Kruti Dev→Unicode • Number→Words • Word Counter" isAuthenticated={isAuthenticated} showHindiHelperButton={false} />

      <main className="mx-auto max-w-5xl w-full p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* EN -> Hindi */}
        <Card className="p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">1. English → Hindi Typing</h2>
            <Button size="sm" variant="outline" onClick={() => copy(hiText)} disabled={!hiText}><Copy className="h-3.5 w-3.5" /> Copy</Button>
          </div>
          <Textarea rows={3} value={enText} onChange={(e) => setEnText(e.target.value)} placeholder="Type English (e.g. mera naam rohit hai)" />
          <div className="font-hindi min-h-[80px] rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-sm text-slate-900 whitespace-pre-line">
            {hiText || "हिंदी आउटपुट यहाँ दिखेगा..."}
          </div>
        </Card>

        {/* Kruti Dev -> Unicode */}
        <Card className="p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">2. Kruti Dev 010 → Unicode</h2>
            <Button size="sm" variant="outline" onClick={() => copy(krutiOut)} disabled={!krutiOut}><Copy className="h-3.5 w-3.5" /> Copy</Button>
          </div>
          <Textarea rows={3} value={krutiIn} onChange={(e) => setKrutiIn(e.target.value)} placeholder="Paste Kruti Dev text here..." />
          <Button size="sm" onClick={() => setKrutiOut(krutiDevToUnicode(krutiIn))}>Convert to Unicode</Button>
          <div className="font-hindi min-h-[48px] rounded-lg border border-blue-200 bg-blue-50/60 p-3 text-sm text-slate-900 whitespace-pre-line">
            {krutiOut || "Converted Unicode Hindi..."}
          </div>
        </Card>

        {/* Case & Word Counter */}
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">3. Word Counter & Case Converter</h2>
          <Textarea rows={4} value={utilText} onChange={(e) => setUtilText(e.target.value)} placeholder="Paste any paragraph here..." />
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
            <span>Words: {words}</span>
            <span>Chars: {chars}</span>
            <span>Lines: {lines}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setUtilText(utilText.toUpperCase())}>UPPER</Button>
            <Button size="sm" variant="outline" onClick={() => setUtilText(utilText.toLowerCase())}>lower</Button>
            <Button size="sm" variant="outline" onClick={() => setUtilText(utilText.replace(/\b\w/g, (c) => c.toUpperCase()))}>Title Case</Button>
            <Button size="sm" variant="outline" onClick={() => setUtilText(utilText.replace(/\s+/g, " ").trim())}>Clean Spaces</Button>
            <Button size="sm" onClick={() => copy(utilText)} disabled={!utilText}><Copy className="h-3.5 w-3.5" /> Copy</Button>
          </div>
        </Card>

        {/* Number -> Words (INR) */}
        <Card className="p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">4. Amount Number → Words (₹ INR)</h2>
            <Button size="sm" variant="outline" onClick={() => copy(inWords)} disabled={!inWords}><Copy className="h-3.5 w-3.5" /> Copy</Button>
          </div>
          <div>
            <Label className="text-xs">Enter Amount (e.g. Cheque / Bill)</Label>
            <Input type="number" className="mt-1" value={rupeeNum} onChange={(e) => setRupeeNum(e.target.value)} />
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-900">
            {inWords || "—"}
          </div>
        </Card>
      </main>
    </div>
  );
}
