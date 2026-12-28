import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Layers,
  Printer,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ServiceIcon } from "@/components/layout/ServiceIcon";
import { ServicesCatalogClient } from "@/components/public/ServicesCatalogClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPublicCatalog, getPublicSettings } from "@/lib/services/server-catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ categories, services }, settings] = await Promise.all([
    getPublicCatalog(),
    getPublicSettings(),
  ]);

  const banner = settings.announcement_banner as
    | { enabled?: boolean; title?: string; message?: string; link?: string }
    | undefined;

  return (
    <PublicShell>
      {/* Announcement Banner */}
      {banner?.enabled !== false && (
        <div className="bg-blue-600 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm">
            <Badge className="bg-white/20 text-white border-white/30">
              {banner?.title ?? "Now Live"}
            </Badge>
            <span>
              {banner?.message ??
                "Shok Sandesh Maker with exact A4 1-up, 2-up, and 4-up vector PDF printing is now live for free!"}
            </span>
            <Link
              href={banner?.link ?? "/services/shok-sandesh-maker"}
              className="font-semibold underline underline-offset-2 hover:text-blue-100"
            >
              Try it now →
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge className="px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                One Platform, Multiple Digital Services
              </Badge>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                Build Print-Ready Cards & Digital Documents{" "}
                <span className="text-blue-600">in Minutes.</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                ROHIT TOOLS is a clean, scalable SaaS platform for everyday digital services. Start
                right away with our Hindi <strong>Shok Sandesh Maker</strong> featuring 5
                traditional templates, live preview, and exact <strong>210 × 297 mm A4</strong>{" "}
                vector PDF export.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/services/shok-sandesh-maker">
                  <Button size="lg">
                    Open Shok Sandesh Maker
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" size="lg">
                    Create Free Account
                  </Button>
                </Link>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Exact A4 1/2/4-up Print
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Embedded Hindi Fonts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Private Cloud Saved Projects
                </span>
              </div>
            </div>

            {/* Hero Visual Card Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-700">
                    Shok Sandesh • 4-up A4 Sheet
                  </span>
                  <Badge variant="success">Vector Ready</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
                  {[1, 2, 3, 4].map((slot) => (
                    <div
                      key={slot}
                      className="rounded border-2 border-double border-slate-700 p-2.5 text-center bg-white aspect-[210/297] flex flex-col justify-between"
                    >
                      <div>
                        <div className="text-[10px] font-bold text-slate-800">ॐ</div>
                        <div className="font-hindi text-[10px] font-bold text-slate-900 mt-0.5">
                          ॥ शोक संदेश ॥
                        </div>
                        <div className="h-px w-8 bg-slate-400 mx-auto my-1" />
                        <div className="font-hindi text-[8px] text-slate-600 leading-snug">
                          पारंपरिक बॉर्डर एवं कार्यक्रम विवरण सहित सटीक प्रिंट
                        </div>
                      </div>
                      <div className="border-t border-slate-200 pt-1 text-[6px] tracking-wider text-slate-400 uppercase">
                        PRINTED BY ROHIT
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>210 × 297 mm • Portrait</span>
                  <span>2 Columns × 2 Rows</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Service Categories
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Modular architecture built to launch new digital tools quickly.
            </p>
          </div>
          <Link href="/services" className="text-sm font-medium text-blue-600 hover:underline">
            Explore full catalog →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/services?category=${cat.slug}`}>
              <Card className="p-5 h-full hover:border-blue-300 hover:shadow-sm transition">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 mb-3">
                  <ServiceIcon name={cat.icon} className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{cat.name}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{cat.description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Tools with Live Search */}
      <section className="bg-slate-100/70 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Featured & Upcoming Tools
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Search our growing suite of digital print and productivity services.
            </p>
          </div>
          <ServicesCatalogClient categories={categories} services={services} compact />
          <div className="mt-8 text-center">
            <Link href="/services">
              <Button variant="outline">
                View All {services.length} Services <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How ROHIT TOOLS Works
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Simple, fast workflow engineered for both individuals and print professionals.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              icon: Layers,
              title: "Choose a Tool & Template",
              desc: "Open a live service like Shok Sandesh Maker and pick from traditional editable templates.",
            },
            {
              step: "02",
              icon: FileCheck2,
              title: "Customize with Live Preview",
              desc: "Enter Hindi or English details, dynamic rows, images, font size, borders, and exact A4 layout.",
            },
            {
              step: "03",
              icon: Printer,
              title: "Export Vector PDF or Print",
              desc: "Download crisp A4 PDF or print directly at 100% scale with cutting guides, and save drafts privately.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="p-6 relative">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  Step {item.step}
                </span>
                <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Pricing Models Overview */}
      <section className="bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Flexible Freemium & Credit Architecture
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Online payments are disabled for the initial launch. Enjoy core tools free while our
              credit & gift card wallet stays ready for future phases.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 border-blue-200 bg-blue-50/30">
              <Badge variant="success">Available Now</Badge>
              <h3 className="text-lg font-bold text-slate-900 mt-3">Free Tools</h3>
              <p className="text-3xl font-bold text-slate-900 mt-2">₹0</p>
              <p className="text-xs text-slate-600 mt-1">No payment required</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Shok Sandesh Maker (full access)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 1-up, 2-up & 4-up A4 printing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Private saved projects
                </li>
              </ul>
            </Card>
            <Card className="p-6">
              <Badge variant="warning">Future Phase</Badge>
              <h3 className="text-lg font-bold text-slate-900 mt-3">Credit-Based Tools</h3>
              <p className="text-3xl font-bold text-slate-900 mt-2">Pay-Per-Use</p>
              <p className="text-xs text-slate-600 mt-1">Configurable from Admin Panel</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-blue-600" /> Secure wallet balance
                </li>
                <li className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-blue-600" /> Gift card redemption codes
                </li>
                <li className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-blue-600" /> Immutable credit ledger
                </li>
              </ul>
            </Card>
            <Card className="p-6">
              <Badge variant="premium">Future Phase</Badge>
              <h3 className="text-lg font-bold text-slate-900 mt-3">Premium Tools</h3>
              <p className="text-3xl font-bold text-slate-900 mt-2">Pro Suite</p>
              <p className="text-xs text-slate-600 mt-1">High-value print & design utilities</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" /> Batch ID cards & certificates
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" /> Server-verified credit billing
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" /> Priority support queue
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-blue-600 px-6 py-12 sm:px-12 text-center text-white shadow-lg">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to start creating on ROHIT TOOLS?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-blue-100">
            Create your free account to save drafts privately, or launch Shok Sandesh Maker right
            away.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
                Create Free Account
              </Button>
            </Link>
            <Link href="/services/shok-sandesh-maker">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Open Shok Sandesh Maker
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
