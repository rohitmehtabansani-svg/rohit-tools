import type { ShokSandeshTemplateMeta } from "./types";

export const SHOK_TEMPLATES: ShokSandeshTemplateMeta[] = [
  {
    slug: "classic-double",
    name: "Classic Double Border",
    nameHi: "पारंपरिक दोहरी बॉर्डर",
    description: "Dignified double-line frame built for crisp everyday black-and-white printing.",
    hasFloralCorners: false,
    hasArchHeader: false,
    hasGarlandTop: false,
    defaultStyle: {
      borderStyle: "double",
      borderWidth: 3,
      accentColor: "#1e293b",
      backgroundColor: "#ffffff",
      paddingMm: 6,
    },
  },
  {
    slug: "floral-lotus",
    name: "Floral Lotus Corner",
    nameHi: "कमल पुष्प बॉर्डर",
    description: "Elegant monochrome lotus & floral corner ornaments with refined inner framing.",
    hasFloralCorners: true,
    hasArchHeader: false,
    hasGarlandTop: false,
    defaultStyle: {
      borderStyle: "floral",
      borderWidth: 2,
      accentColor: "#334155",
      backgroundColor: "#fffefb",
      paddingMm: 7,
    },
  },
  {
    slug: "royal-arch",
    name: "Royal Arch Frame",
    nameHi: "राजसी मेहराब फ्रेम",
    description: "Traditional arched title band with ornamental corner flourishes and clean divider.",
    hasFloralCorners: true,
    hasArchHeader: true,
    hasGarlandTop: false,
    defaultStyle: {
      borderStyle: "ornate",
      borderWidth: 3,
      accentColor: "#1f2937",
      backgroundColor: "#ffffff",
      paddingMm: 6,
    },
  },
  {
    slug: "minimal-solemn",
    name: "Minimal Solemn White",
    nameHi: "सरल एवं शालीन",
    description: "Clean modern typography with subtle thin double rules for minimal ink usage.",
    hasFloralCorners: false,
    hasArchHeader: false,
    hasGarlandTop: false,
    defaultStyle: {
      borderStyle: "solid",
      borderWidth: 1,
      accentColor: "#0f172a",
      backgroundColor: "#ffffff",
      paddingMm: 7,
    },
  },
  {
    slug: "traditional-kalash",
    name: "Traditional Garland Frame",
    nameHi: "पारंपरिक पुष्प माला",
    description: "Warm ivory card adorned with ceremonial garland border and lotus motifs.",
    hasFloralCorners: true,
    hasArchHeader: false,
    hasGarlandTop: true,
    defaultStyle: {
      borderStyle: "floral",
      borderWidth: 3,
      accentColor: "#3b2f2f",
      backgroundColor: "#fffdf7",
      paddingMm: 7,
    },
  },
];

export function getTemplateMeta(slug: string): ShokSandeshTemplateMeta {
  return SHOK_TEMPLATES.find((t) => t.slug === slug) ?? SHOK_TEMPLATES[0];
}
