import type { ShokSandeshTemplateMeta } from "./types";

export const SHOK_TEMPLATES: ShokSandeshTemplateMeta[] = [
  {
    slug: "classic-pill",
    name: "क्लासिक पिल हेडर",
    subtitle: "फूलदार कोने + पंक्तिवार कार्यक्रम + प्रेषक",
    layoutKind: "pill-rows",
    defaultProgramsCount: 4,
  },
  {
    slug: "badge-four-col",
    name: "बॉर्डर बैज (4 कॉलम)",
    subtitle: "ऊपर काला बैज + 4 कॉलम + शोकाकुल/भवदीय",
    layoutKind: "badge-cols",
    defaultProgramsCount: 4,
  },
  {
    slug: "badge-three-col",
    name: "बॉर्डर बैज (3 कॉलम)",
    subtitle: "ऊपर काला बैज + 3 कॉलम + शोकाकुल/भवदीय",
    layoutKind: "badge-cols",
    defaultProgramsCount: 3,
  },
  {
    slug: "simple-clean",
    name: "सरल दोहरी बॉर्डर",
    subtitle: "कम स्याही वाला साफ़ और शालीन डिज़ाइन",
    layoutKind: "simple-rows",
    defaultProgramsCount: 4,
  },
  {
    slug: "floral-garland",
    name: "पुष्प माला बॉर्डर",
    subtitle: "सजावटी पुष्प कोने + क्लासिक कार्ड",
    layoutKind: "floral-rows",
    defaultProgramsCount: 4,
  },
];

export function getTemplateMeta(slug: string): ShokSandeshTemplateMeta {
  return SHOK_TEMPLATES.find((t) => t.slug === slug) ?? SHOK_TEMPLATES[0];
}
