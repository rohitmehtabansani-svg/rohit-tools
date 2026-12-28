import Link from "next/link";
import { Layers } from "lucide-react";

export function BrandLogo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group shrink-0">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm group-hover:bg-blue-700 transition">
        <Layers className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-bold tracking-tight text-slate-900">ROHIT TOOLS</span>
        {!compact && (
          <span className="text-[10px] font-medium text-slate-500 hidden sm:block">
            One Platform, Multiple Digital Services
          </span>
        )}
      </span>
    </Link>
  );
}
