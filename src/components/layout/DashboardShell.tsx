"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderKanban,
  LayoutDashboard,
  LayoutGrid,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/Logo";
import { SignOutButton } from "@/components/dashboard/SignOutButton";

const USER_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Saved Projects", icon: FolderKanban },
  { href: "/wallet", label: "Wallet & Credits", icon: Wallet },
  { href: "/profile", label: "Profile & Settings", icon: User },
  { href: "/services", label: "All Services", icon: LayoutGrid },
];

export function DashboardShell({
  userName,
  userEmail,
  isAdmin,
  children,
}: {
  userName: string;
  userEmail: string;
  isAdmin: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <BrandLogo compact />
        </div>

        <nav className="flex-1 p-2.5 lg:p-3 flex flex-wrap lg:flex-col gap-1">
          {USER_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 lg:px-3 py-1.5 lg:py-2 text-xs lg:text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 lg:px-3 py-1.5 lg:py-2 text-xs lg:text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition mt-0 lg:mt-2"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Admin Panel
            </Link>
          )}
        </nav>

        <div className="hidden lg:block border-t border-slate-100 p-4 space-y-2">
          <div className="px-2">
            <p className="text-sm font-semibold text-slate-900 truncate">{userName}</p>
            <p className="text-xs text-slate-500 truncate">{userEmail}</p>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
