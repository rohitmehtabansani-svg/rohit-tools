export type SchoolFeeMode = "fee-card" | "fee-receipt";
export type SchoolFeeTheme = "navy" | "bw" | "maroon" | "green";
export type SchoolCardsPerPage = 1 | 2 | 4;
export type SchoolPageOrientation = "portrait" | "landscape";

export interface FeeParticularRow {
  id: string;
  label: string;
  amount: string; // blank for pen writing OR numeric string for auto-total
}

export interface SchoolFeeData {
  mode: SchoolFeeMode;
  schoolName: string;
  schoolLocation: string;
  schoolAddress: string;
  schoolContact: string;
  motto: string;
  logoUrl: string;
  showWatermark: boolean;
  // Optional pre-filled student details (leave blank for printable blank cards!)
  studentName: string;
  fatherName: string;
  studentClass: string;
  section: string;
  rollNo: string;
  admissionNo: string;
  // Receipt-only fields
  receiptNo: string;
  receiptDate: string;
  forMonth: string;
  particulars: FeeParticularRow[];
  // Card-only fields
  importantNotes: string;
  // Signatures
  leftSignLabel: string;
  rightSignLabel: string;
  showCutMarks: boolean;
}

export const THEME_COLORS: Record<
  SchoolFeeTheme,
  { name: string; primary: string; secondary: string; softBg: string; border: string }
> = {
  navy: {
    name: "Navy Blue",
    primary: "#0b326c",
    secondary: "#1e5aa8",
    softBg: "#eaf2ff",
    border: "#0b326c",
  },
  bw: {
    name: "Black & White",
    primary: "#111111",
    secondary: "#333333",
    softBg: "#f3f4f6",
    border: "#111111",
  },
  maroon: {
    name: "Royal Maroon",
    primary: "#6b1525",
    secondary: "#9f2a3d",
    softBg: "#fdf2f4",
    border: "#6b1525",
  },
  green: {
    name: "Classic Green",
    primary: "#0f4c3a",
    secondary: "#1b7a5d",
    softBg: "#ecfdf5",
    border: "#0f4c3a",
  },
};

export const ACADEMIC_MONTHS = [
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
] as const;
