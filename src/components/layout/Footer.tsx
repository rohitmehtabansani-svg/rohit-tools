import Link from "next/link";
import { BrandLogo } from "./Logo";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo />
            <p className="max-w-md text-sm text-slate-500 leading-relaxed">
              ROHIT TOOLS is a modern, independent multi-service SaaS platform built for crisp
              digital cards, print-ready A4 PDFs, and everyday utility tools.
            </p>
            <p className="text-xs font-medium text-slate-400">
              One Platform, Multiple Digital Services.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/services" className="hover:text-blue-600">
                  All Services
                </Link>
              </li>
              <li>
                <Link href="/services/shok-sandesh-maker" className="hover:text-blue-600">
                  Shok Sandesh Maker
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-blue-600">
                  Pricing & Credits
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-blue-600">
                  User Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-3">Company & Legal</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/about" className="hover:text-blue-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-blue-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-600">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ROHIT TOOLS. All rights reserved.</p>
          <p>Independent SaaS Platform • Built for A4 Precision Printing</p>
        </div>
      </div>
    </footer>
  );
}
