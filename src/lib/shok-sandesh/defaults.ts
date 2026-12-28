import { getHindiWeekday } from "./dates";
import type { ShokSandeshData, ShokSandeshStyle } from "./types";

export const DEFAULT_SHOK_DATA: ShokSandeshData = {
  topHeading: "॥ शोक संदेश ॥",
  subHeading: "अत्यंत दुःख के साथ सूचित करना पड़ रहा है कि",
  deceasedName: "स्व. श्री [मृतक का नाम]",
  deceasedRelationLabel: "पुत्र/पुत्री/पत्नी",
  guardianName: "श्री [पिता/पति का नाम]",
  age: "72 वर्ष",
  villageAddress: "ग्राम एवं पोस्ट - [गांव का नाम], जिला - [जिला]",
  deathDate: "2026-12-20",
  deathDay: getHindiWeekday("2026-12-20"),
  mainMessage:
    "हमारे पूजनीय पिताजी का आकस्मिक स्वर्गवास दिनांक 20 दिसंबर 2026, दिन रविवार को हो गया है। उनकी दिवंगत आत्मा की शांति हेतु विभिन्न धार्मिक कार्यक्रम निम्नलिखित तिथि एवं स्थान पर संपन्न होंगे। कृपया पधारकर दिवंगत आत्मा को श्रद्धांजलि अर्पित करें।",
  closingBlessing: "ईश्वर दिवंगत आत्मा को शांति एवं अपने श्री चरणों में स्थान प्रदान करें।",
  programs: [
    {
      id: "prog-1",
      name: "दशकर्म एवं मुंडन",
      date: "2026-12-29",
      day: getHindiWeekday("2026-12-29"),
      time: "प्रातः 10:00 बजे",
      venue: "निज निवास स्थान",
    },
    {
      id: "prog-2",
      name: "श्रद्धांजलि सभा एवं ब्रह्मभोज",
      date: "2027-01-01",
      day: getHindiWeekday("2027-01-01"),
      time: "दोपहर 12:00 बजे",
      venue: "निज निवास परिसर",
    },
  ],
  grievingFamilyTitle: "शोकाकुल परिवार",
  grievingFamilyNames:
    "श्री [नाम 1], श्री [नाम 2], श्री [नाम 3] एवं समस्त परिवारजन, मित्रगण व ग्रामवासी।",
  contactNumbers: "98XXXXXX01, 97XXXXXX02",
  printedBy: "PRINTED BY ROHIT",
  portraitImageUrl: "",
  decorationImageUrl: "",
  showOmSymbol: true,
  showDivider: true,
  showPrintedBy: true,
};

export const DEFAULT_SHOK_STYLE: ShokSandeshStyle = {
  templateSlug: "classic-double",
  fontFamily: "noto",
  fontScale: 1,
  lineHeight: 1.45,
  textAlign: "center",
  borderWidth: 3,
  borderStyle: "double",
  accentColor: "#1e293b",
  backgroundColor: "#ffffff",
  paddingMm: 6,
  showCutMarks: true,
};
