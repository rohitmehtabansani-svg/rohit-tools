"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Check, Copy, Languages, Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";

export function StudioHeader({
  title,
  subtitle,
  isAuthenticated,
  onPrint,
  printLabel = "प्रिंट / PDF",
  showHindiHelperButton = true,
  children,
}: {
  title: string;
  subtitle?: string;
  isAuthenticated: boolean;
  onPrint?: () => void;
  printLabel?: string;
  showHindiHelperButton?: boolean;
  children?: React.ReactNode;
}) {
  const [showHindi, setShowHindi] = useState(false);
  const [enInput, setEnInput] = useState("");
  const [hiOutput, setHiOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!showHindi || !enInput.trim()) {
      setHiOutput("");
      return;
    }
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const res = await fetch(`/api/utils/transliterate?text=${encodeURIComponent(enInput)}`);
        if (res.ok) {
          const d = await res.json();
          setHiOutput(d.result ?? "");
        }
      } finally {
        setBusy(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [enInput, showHindi]);

  const handleCopy = async () => {
    if (!hiOutput.trim()) return;
    await navigator.clipboard.writeText(hiOutput);
    setCopied(true);
    toast.success("हिंदी टेक्स्ट कॉपी हो गया!");
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="no-print sticky top-0 z-30">
      <header className="border-b border-slate-200 bg-white px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href={isAuthenticated ? "/dashboard" : "/services"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            title="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{title}</p>
            {subtitle && (
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showHindiHelperButton && (
            <Button
              variant={showHindi ? "default" : "outline"}
              size="sm"
              onClick={() => setShowHindi((v) => !v)}
              className={
                showHindi
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              }
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="font-hindi hidden sm:inline">EN → हिं</span>
            </Button>
          )}
          {children}
          {onPrint && (
            <Button size="sm" onClick={onPrint}>
              <Printer className="h-3.5 w-3.5" />
              <span className="font-hindi">{printLabel}</span>
            </Button>
          )}
        </div>
      </header>

      {showHindi && (
        <div className="border-b border-emerald-200 bg-emerald-50/95 px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-2 items-stretch md:items-center">
            <Input
              value={enInput}
              onChange={(e) => setEnInput(e.target.value)}
              placeholder="English mein likhein (Hindi ban jayegi)..."
              className="h-9 text-sm bg-white border-emerald-200 flex-1"
              autoFocus
            />
            <div className="flex-1 flex items-center rounded-lg border border-emerald-300 bg-white px-3 h-9 min-w-0">
              <span className="font-hindi text-sm text-slate-900 truncate">
                {busy ? "बदल रहा है..." : hiOutput || "हिंदी टेक्स्ट यहाँ दिखेगा..."}
              </span>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                size="sm"
                onClick={handleCopy}
                disabled={!hiOutput.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white h-9"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "कॉपी हुआ!" : "Copy हिंदी"}
              </Button>
              <button
                type="button"
                onClick={() => setShowHindi(false)}
                className="p-1.5 text-slate-500 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
