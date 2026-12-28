import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  email: z.email("Please enter a valid email address"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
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
  name: z.string().max(80),
  date: z.string().max(20),
  day: z.string().max(40),
  time: z.string().max(60).default(""),
});

export const shokSandeshDataSchema = z.object({
  relation: z.string().max(40).default("पिता"),
  deceasedName: z.string().max(140),
  deathDate: z.string().max(20),
  deathDay: z.string().max(40).default(""),
  programs: z.array(programRowSchema).max(6),
  shokakulNames: z.string().max(1000),
  senderName: z.string().max(140),
  senderAddress: z.string().max(220).default(""),
  senderMobile: z.string().max(60).default(""),
  printedBy: z.string().max(120).default("PRINTED BY ROHIT"),
  showAddressBlank: z.boolean().default(true),
  customOpening: z.string().max(600).default(""),
  customClosing: z.string().max(400).default(""),
  portraitImageUrl: z.string().max(2_000_000).optional().default(""),
});

export const shokSandeshStyleSchema = z.object({
  templateSlug: z.enum([
    "classic-pill",
    "badge-four-col",
    "badge-three-col",
    "simple-clean",
    "floral-garland",
  ]),
  fontFamily: z.enum(["noto", "mangal"]),
  fontScale: z.number().min(0.8).max(1.25),
  showCutMarks: z.boolean().default(true),
  showPrintedBy: z.boolean().default(true),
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
