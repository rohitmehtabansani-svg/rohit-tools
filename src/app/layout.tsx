import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ROHIT TOOLS — One Platform, Multiple Digital Services",
    template: "%s | ROHIT TOOLS",
  },
  description:
    "Modern multi-service online SaaS platform. Create Hindi Shok Sandesh cards with exact A4 vector PDF export & printing, manage projects, and access upcoming digital utilities.",
  keywords: [
    "ROHIT TOOLS",
    "Shok Sandesh Maker",
    "Hindi condolence card maker",
    "A4 print PDF",
    "digital tools SaaS",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoDevanagari.variable}`}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
