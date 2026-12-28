export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageUpload(file: File): UploadValidationResult {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Only JPG, PNG, WebP, or SVG images are allowed.",
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: "Selected file is empty." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "File size must be 5 MB or smaller." };
  }
  return { valid: true };
}

export function sanitizeFileName(name: string): string {
  const dotIdx = name.lastIndexOf(".");
  const ext = dotIdx > -1 ? name.slice(dotIdx).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
  const base = (dotIdx > -1 ? name.slice(0, dotIdx) : name)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${base || "asset"}${ext || ".png"}`;
}
