export type ShokTemplateSlug =
  | "classic-double"
  | "floral-lotus"
  | "royal-arch"
  | "minimal-solemn"
  | "traditional-kalash";

export type ShokFontFamily = "noto" | "mangal" | "krutidev";
export type ShokBorderStyle = "double" | "solid" | "floral" | "ornate" | "none";
export type ShokTextAlign = "center" | "left" | "justify";
export type CardsPerPage = 1 | 2 | 4;

export interface ProgramRow {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  day: string; // Auto-calculated Hindi day
  time: string;
  venue: string;
}

export interface ShokSandeshData {
  topHeading: string;
  subHeading: string;
  deceasedName: string;
  deceasedRelationLabel: string;
  guardianName: string;
  age: string;
  villageAddress: string;
  deathDate: string; // YYYY-MM-DD
  deathDay: string;
  mainMessage: string;
  closingBlessing: string;
  programs: ProgramRow[];
  grievingFamilyTitle: string;
  grievingFamilyNames: string;
  contactNumbers: string;
  printedBy: string;
  portraitImageUrl: string;
  decorationImageUrl: string;
  showOmSymbol: boolean;
  showDivider: boolean;
  showPrintedBy: boolean;
}

export interface ShokSandeshStyle {
  templateSlug: ShokTemplateSlug;
  fontFamily: ShokFontFamily;
  fontScale: number; // 0.75 to 1.35
  lineHeight: number; // 1.15 to 1.85
  textAlign: ShokTextAlign;
  borderWidth: number; // 1 to 6
  borderStyle: ShokBorderStyle;
  accentColor: string;
  backgroundColor: string;
  paddingMm: number; // 3 to 14
  showCutMarks: boolean;
}

export interface ShokSandeshTemplateMeta {
  slug: ShokTemplateSlug;
  name: string;
  nameHi: string;
  description: string;
  defaultStyle: Partial<ShokSandeshStyle>;
  hasFloralCorners: boolean;
  hasArchHeader: boolean;
  hasGarlandTop: boolean;
}
