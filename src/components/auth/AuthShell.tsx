import Link from "next/link";
import { BrandLogo } from "@/components/layout/Logo";
import { Card } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <BrandLogo />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
          </div>
        </div>

        {!configured && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Supabase not connected yet.</strong> Add a brand-new Supabase project URL and
              anon key in <code>.env.local</code> (do not use your existing Rohit Online Center
              project) to activate live login & cloud saving.
            </div>
          </div>
        )}

        <Card className="p-6 sm:p-7 shadow-sm">{children}</Card>

        <p className="text-center text-xs text-slate-500">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="text-blue-600 hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-blue-600 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
