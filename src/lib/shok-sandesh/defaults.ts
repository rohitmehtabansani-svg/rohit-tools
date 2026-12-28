import { getHindiWeekday } from "./dates";
import type { ShokSandeshData, ShokSandeshStyle } from "./types";

export const RELATION_OPTIONS = [
  "पिता",
  "माता",
  "पति",
  "पत्नी",
  "दादा",
  "दादी",
  "नाना",
  "नानी",
  "भाई",
  "बहन",
  "चाचा",
  "चाची",
] as const;

export const DEFAULT_SHOK_DATA: ShokSandeshData = {
  relation: "पिता",
  deceasedName: "स्व. [मृतक का नाम]",
  deathDate: "2026-12-24",
  deathDay: getHindiWeekday("2026-12-24"),
  programs: [
    { id: "p-1", name: "दशगात्र", date: "2027-01-02", day: getHindiWeekday("2027-01-02"), time: "" },
    { id: "p-2", name: "विरखोद", date: "2027-01-03", day: getHindiWeekday("2027-01-03"), time: "" },
    { id: "p-3", name: "ब्रह्मभोज", date: "2027-01-05", day: getHindiWeekday("2027-01-05"), time: "दोपहर 12:00 बजे से" },
    { id: "p-4", name: "बरखी", date: "2027-01-06", day: getHindiWeekday("2027-01-06"), time: "" },
  ],
  shokakulNames: "[नाम 1], [नाम 2], [नाम 3],\n[नाम 4], [नाम 5] एवं\nसमस्त परिवार।",
  senderName: "[प्रेषक का नाम]",
  senderAddress: "ग्राम–[गांव], पो०–[पोस्ट]",
  senderMobile: "98XXXXXX01",
  printedBy: "PRINTED BY ROHIT",
  showAddressBlank: true,
  customOpening: "",
  customClosing: "",
  portraitImageUrl: "",
};

export const DEFAULT_SHOK_STYLE: ShokSandeshStyle = {
  templateSlug: "classic-pill",
  fontFamily: "noto",
  fontScale: 1,
  showCutMarks: true,
  showPrintedBy: true,
};
