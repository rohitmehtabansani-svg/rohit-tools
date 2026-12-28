import Link from "next/link";
import { Layers, Printer, ShieldCheck, Zap } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "About Us",
  description: "Learn about ROHIT TOOLS — One Platform, Multiple Digital Services.",
};

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            About ROHIT TOOLS
          </h1>
          <p className="text-lg text-blue-600 font-medium">
            One Platform, Multiple Digital Services.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            ROHIT TOOLS is a completely independent multi-service SaaS platform designed to help
            individuals, families, schools, and local print centers produce sharp, accurate,
            print-ready digital cards and documents directly in the browser.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            {
              icon: Printer,
              title: "Exact A4 Print Accuracy",
              desc: "Every printable template uses true millimeter CSS layout (210 × 297 mm) and HarfBuzz Devanagari shaping for crisp Hindi vector PDFs.",
            },
            {
              icon: ShieldCheck,
              title: "Strict User Privacy & RLS",
              desc: "Built on PostgreSQL Row Level Security so your saved projects, contact details, and uploaded photos remain strictly private.",
            },
            {
              icon: Layers,
              title: "Modular SaaS Expansion",
              desc: "New tools like ID Card Maker, Visiting Cards, Resumes, and Passport Photo sheets plug straight into our service registry.",
            },
            {
              icon: Zap,
              title: "Future-Ready Credit Wallet",
              desc: "Prepared for atomic server-verified credits and gift card redemption without compromising security or rebuilding the core.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6 space-y-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/services/shok-sandesh-maker">
            <Button>Open Shok Sandesh Maker</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline">Contact Support</Button>
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
