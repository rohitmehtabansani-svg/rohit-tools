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
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    highlights: ["CR80 & A4 grids", "Photo & QR code support", "Batch ready"],
  },
  "visiting-card-maker": {
    slug: "visiting-card-maker",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-sky-50 text-sky-700 border-sky-200",
    highlights: ["Double-sided layouts", "10-up A4 sheet", "Bleed safe"],
  },
  "resume-maker": {
    slug: "resume-maker",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    highlights: ["ATS friendly", "Multiple clean themes", "Vector PDF"],
  },
  "invitation-card-maker": {
    slug: "invitation-card-maker",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-rose-50 text-rose-700 border-rose-200",
    highlights: ["Hindi & English", "Floral borders", "Print ready"],
  },
  "photo-editing-tools": {
    slug: "photo-editing-tools",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-violet-50 text-violet-700 border-violet-200",
    highlights: ["Crop & resize", "Brightness & contrast", "Fast local processing"],
  },
  "passport-photo-maker": {
    slug: "passport-photo-maker",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    highlights: ["Exact mm sizing", "4x6 & A4 sheets", "Cut guides"],
  },
  "certificate-maker": {
    slug: "certificate-maker",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-amber-50 text-amber-700 border-amber-200",
    highlights: ["Ornate frames", "Signature & seal slots", "A4 Landscape PDF"],
  },
  "pdf-tools": {
    slug: "pdf-tools",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-slate-100 text-slate-700 border-slate-200",
    highlights: ["Merge & split", "Compress", "Reorder pages"],
  },
  "document-generator": {
    slug: "document-generator",
    hasStudio: false,
    plannedPhase: 5,
    accentClass: "bg-teal-50 text-teal-700 border-teal-200",
    highlights: ["Structured forms", "Hindi & English", "Instant A4 PDF"],
  },
  "school-fee-receipt-maker": {
    slug: "school-fee-receipt-maker",
    hasStudio: true,
    plannedPhase: 2,
    accentClass: "bg-blue-50 text-blue-700 border-blue-200",
    highlights: ["12-month Fee Card (April–March)", "Logo watermark & motto box", "Fee Receipt with auto-total", "A4 Portrait 1/2/4-up printing"],
  },
};

export function isServiceStudioReady(slug: string): boolean {
  return Boolean(SERVICE_REGISTRY[slug]?.hasStudio);
}
