import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  email: z.email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.email("Please enter a valid email address"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Please enter a subject").max(140),
  message: z.string().trim().min(10, "Please describe your request (min 10 characters)").max(2000),
});

export const projectSaveSchema = z.object({
  id: z.uuid().optional(),
  serviceSlug: z.string().trim().min(2).max(80),
  templateSlug: z.string().trim().max(80).optional(),
  title: z.string().trim().min(2, "Please enter a project title").max(160),
  status: z.enum(["draft", "completed", "archived"]).default("draft"),
  data: z.record(z.string(), z.unknown()),
  layoutConfig: z.record(z.string(), z.unknown()).default({}),
});

export const programRowSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().max(120),
  date: z.string().max(20),
  day: z.string().max(40),
  time: z.string().max(60).default(""),
  venue: z.string().max(160).default(""),
});

export const shokSandeshDataSchema = z.object({
  topHeading: z.string().max(120).default("॥ शोक संदेश ॥"),
  subHeading: z.string().max(120).default("अत्यंत दुःख के साथ सूचित करना पड़ रहा है"),
  deceasedName: z.string().max(140),
  deceasedRelationLabel: z.string().max(60).default("पिता/पति"),
  guardianName: z.string().max(140),
  age: z.string().max(40),
  villageAddress: z.string().max(260),
  deathDate: z.string().max(20),
  deathDay: z.string().max(40).default(""),
  mainMessage: z.string().max(1500),
  closingBlessing: z.string().max(180).default("ईश्वर दिवंगत आत्मा को शांति एवं अपने श्री चरणों में स्थान प्रदान करें।"),
  programs: z.array(programRowSchema).max(12),
  grievingFamilyTitle: z.string().max(80).default("शोकाकुल परिवार"),
  grievingFamilyNames: z.string().max(1200),
  contactNumbers: z.string().max(240),
  printedBy: z.string().max(120).default("PRINTED BY ROHIT"),
  portraitImageUrl: z.string().max(2_000_000).optional().default(""),
  decorationImageUrl: z.string().max(2_000_000).optional().default(""),
  showOmSymbol: z.boolean().default(true),
  showDivider: z.boolean().default(true),
  showPrintedBy: z.boolean().default(true),
});

export const shokSandeshStyleSchema = z.object({
  templateSlug: z.enum([
    "classic-double",
    "floral-lotus",
    "royal-arch",
    "minimal-solemn",
    "traditional-kalash",
  ]),
  fontFamily: z.enum(["noto", "mangal", "krutidev"]),
  fontScale: z.number().min(0.75).max(1.35),
  lineHeight: z.number().min(1.15).max(1.85),
  textAlign: z.enum(["center", "left", "justify"]),
  borderWidth: z.number().min(1).max(6),
  borderStyle: z.enum(["double", "solid", "floral", "ornate", "none"]),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  paddingMm: z.number().min(3).max(14),
  showCutMarks: z.boolean().default(true),
});

export const shokSandeshPdfRequestSchema = z.object({
  data: shokSandeshDataSchema,
  style: shokSandeshStyleSchema,
  cardsPerPage: z.union([z.literal(1), z.literal(2), z.literal(4)]),
});

export const giftCardGenerateSchema = z.object({
  count: z.number().int().min(1).max(50),
  credits: z.number().int().min(1).max(100000),
  monetaryValueInr: z.number().min(0).max(500000).default(0),
  batchLabel: z.string().trim().max(80).optional(),
  expiresAt: z.string().optional().nullable(),
});

export const redeemGiftCardSchema = z.object({
  code: z.string().trim().min(8, "Enter a valid gift card code").max(40),
});

export const adminServiceUpdateSchema = z.object({
  id: z.uuid(),
  status: z.enum(["active", "coming_soon", "inactive", "maintenance"]).optional(),
  pricing_model: z.enum(["free", "credit", "premium"]).optional(),
  credit_cost: z.number().int().min(0).max(100000).optional(),
  is_featured: z.boolean().optional(),
  short_description: z.string().trim().max(300).optional(),
});

export const adminSettingUpdateSchema = z.object({
  key: z.string().trim().min(2).max(80),
  value: z.record(z.string(), z.unknown()),
  is_public: z.boolean().optional(),
});
