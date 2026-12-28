export type ShokTemplateSlug =
  | "classic-pill"
  | "badge-four-col"
  | "badge-three-col"
  | "simple-clean"
  | "floral-garland";

export type ShokFontFamily = "noto" | "mangal";
export type CardsPerPage = 1 | 2 | 4;

export interface ProgramRow {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  day: string; // Auto-calculated Hindi day
  time: string;
}

export interface ShokSandeshData {
  relation: string; // पिता, माता, पति, पत्नी, दादा, दादी, भाई, etc.
  deceasedName: string;
  deathDate: string; // YYYY-MM-DD
  deathDay: string; // Auto Hindi day
  programs: ProgramRow[];
  shokakulNames: string;
  senderName: string;
  senderAddress: string;
  senderMobile: string;
  printedBy: string;
  // Optional overrides (hidden inside collapsed Advanced section)
  showAddressBlank: boolean;
  customOpening: string;
  customClosing: string;
  portraitImageUrl: string;
}

export interface ShokSandeshStyle {
  templateSlug: ShokTemplateSlug;
  fontFamily: ShokFontFamily;
  fontScale: number; // 0.8 to 1.25
  showCutMarks: boolean;
  showPrintedBy: boolean;
}

export interface ShokSandeshTemplateMeta {
  slug: ShokTemplateSlug;
  name: string;
  subtitle: string;
  layoutKind: "pill-rows" | "badge-cols" | "simple-rows" | "floral-rows";
  defaultProgramsCount: number;
}
