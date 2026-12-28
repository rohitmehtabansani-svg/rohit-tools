"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";

function VerifyEmailInner() {
  const params = useSearchParams();
  const email = params.get("email");
  return (
    <div className="text-center space-y-4 py-2">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <MailCheck className="h-6 w-6" />
      </div>
      <p className="text-sm text-slate-700 leading-relaxed">
        We sent a verification link{email ? <> to <strong>{email}</strong></> : ""}. Please open
        your email and click the confirmation link to activate your ROHIT TOOLS account.
      </p>
      <div className="pt-2 flex justify-center gap-2">
        <Link href="/login">
          <Button>Go to Sign In</Button>
        </Link>
        <Link href="/services/shok-sandesh-maker">
          <Button variant="outline">Try Shok Sandesh Maker</Button>
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell title="Verify your email" subtitle="One quick step to secure your account.">
      <Suspense fallback={null}>
        <VerifyEmailInner />
      </Suspense>
    </AuthShell>
  );
}
