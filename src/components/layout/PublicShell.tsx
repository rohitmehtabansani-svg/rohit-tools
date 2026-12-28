import Link from "next/link";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { getSessionUser } from "@/lib/auth/guards";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar
        isAuthenticated={Boolean(session)}
        isAdmin={Boolean(session?.isAdmin)}
        userName={session?.fullName}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
