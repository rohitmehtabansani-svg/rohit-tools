// Modular Service Registry — add new digital services here without touching
// core authentication, wallet, dashboard, or admin systems.

export interface RegisteredToolMeta {
  slug: string;
  hasStudio: boolean;
  plannedPhase: number;
  accentClass: string;
  highlights: string[];
}

export const SERVICE_REGISTRY: Record<string, RegisteredToolMeta> = {
  "shok-sandesh-maker": {
    slug: "shok-sandesh-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-blue-50 text-blue-700 border-blue-200",
    highlights: [
      "5 traditional Hindi templates",
      "Dynamic ceremony rows & auto Hindi day",
      "Noto Sans Devanagari, Mangal & Kruti Dev converter",
      "Exact A4 1-up, 2-up & 4-up (2×2) vector PDF & print",
    ],
  },
  "id-card-maker": {
    slug: "id-card-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    highlights: ["CR80 & A4 grids", "Photo & QR code support", "Portrait & Landscape"],
  },
  "visiting-card-maker": {
    slug: "visiting-card-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-sky-50 text-sky-700 border-sky-200",
    highlights: ["4 pro templates", "10-up A4 sheet", "Auto vCard QR"],
  },
  "resume-maker": {
    slug: "resume-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    highlights: ["ATS friendly", "3 clean themes", "A4 Portrait PDF"],
  },
  "invitation-card-maker": {
    slug: "invitation-card-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-rose-50 text-rose-700 border-rose-200",
    highlights: ["Hindi & English", "4 themes", "1/2/4-up A4 Landscape"],
  },
  "photo-editing-tools": {
    slug: "photo-editing-tools",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-violet-50 text-violet-700 border-violet-200",
    highlights: ["Resize & compress KB", "Brightness/contrast/B&W", "100% local processing"],
  },
  "passport-photo-maker": {
    slug: "passport-photo-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    highlights: ["Exact 35×45 mm sizing", "4×6 & A4 sheets", "Cut borders"],
  },
  "certificate-maker": {
    slug: "certificate-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-amber-50 text-amber-700 border-amber-200",
    highlights: ["4 ornate themes", "Logo & seal slots", "A4 Landscape PDF"],
  },
  "pdf-tools": {
    slug: "pdf-tools",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-slate-100 text-slate-700 border-slate-200",
    highlights: ["Merge & split", "Image to PDF", "Rotate pages locally"],
  },
  "document-generator": {
    slug: "document-generator",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-teal-50 text-teal-700 border-teal-200",
    highlights: ["Hindi & English templates", "Applications & affidavits", "Instant A4 PDF"],
  },
  "school-fee-receipt-maker": {
    slug: "school-fee-receipt-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-blue-50 text-blue-700 border-blue-200",
    highlights: ["12-month Fee Card (April–March)", "Logo watermark & motto box", "Fee Receipt with auto-total", "A4 Portrait/Landscape 1/2/4-up"],
  },
  "qr-code-generator": {
    slug: "qr-code-generator",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    highlights: ["UPI Payment Standee QR", "WhatsApp / Wi-Fi / URL QR", "High-res PNG & A4 print"],
  },
  "invoice-bill-maker": {
    slug: "invoice-bill-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    highlights: ["Auto CGST/SGST calculation", "Discount & cash memo", "Logo & A4 PDF print"],
  },
  "biodata-maker": {
    slug: "biodata-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-rose-50 text-rose-700 border-rose-200",
    highlights: ["Hindi & English Shadi Bio-Data", "Photo & ornate borders", "4 royal themes"],
  },
  "poster-banner-maker": {
    slug: "poster-banner-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-amber-50 text-amber-700 border-amber-200",
    highlights: ["Notice, To-Let, Admission & Sale presets", "A4 Portrait/Landscape", "Custom colors"],
  },
  "text-typing-tools": {
    slug: "text-typing-tools",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-sky-50 text-sky-700 border-sky-200",
    highlights: ["Live EN→Hindi typing", "Kruti Dev→Unicode", "Number→Words (INR) & Counter"],
  },
  "signature-maker": {
    slug: "signature-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-violet-50 text-violet-700 border-violet-200",
    highlights: ["Draw or type signature", "Transparent PNG", "Govt form 140×60 JPG"],
  },
};

export function isServiceStudioReady(slug: string): boolean {
  return Boolean(SERVICE_REGISTRY[slug]?.hasStudio);
}
