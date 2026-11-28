"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ScanSearch,
  Bot,
  History,
  UserRound,
  Activity,
  Bell,
  Droplets,
  CloudSun,
  Users,
  Settings,
  LogOut,
  Sprout,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { InstallPrompt } from "@/components/InstallPrompt";
import { ProjectOverviewModal } from "@/components/ProjectOverviewModal";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

// Icon sidebar matching Image 3 & Image 1
const DESKTOP_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/detect", label: "Diagnostics", icon: Activity },
  { href: "/assistant", label: "AI Advisor", icon: Bot },
  { href: "/history", label: "History", icon: History },
  { href: "/profile", label: "Farmer Profile", icon: UserRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, loading, configured, signOut } = useAuth();
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-screen bg-[#f8faf8]">
      {/* LEFT ICON SIDEBAR (Desktop matching Image 3) */}
      <aside className="sticky top-0 hidden h-screen w-20 flex-col items-center justify-between border-r border-emerald-950/5 bg-white py-6 shadow-sm md:flex z-30">
        <div className="flex flex-col items-center gap-8">
          {/* App Logo Icon */}
          <Link
            href="/dashboard"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-900/20"
            title="AgriMitra Home"
          >
            <Sprout className="h-6 w-6" />
          </Link>

          {/* Navigation Icon List */}
          <nav className="flex flex-col items-center gap-3">
            {DESKTOP_NAV.map((n) => {
              const isActive = active(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  title={n.label}
                  className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/15"
                      : "text-gray-400 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  <n.icon className="h-5 w-5" />
                  {/* Tooltip */}
                  <span className="absolute left-14 hidden whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1 text-xs font-medium text-white shadow-md group-hover:block z-50">
                    {n.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Controls */}
        <div className="flex flex-col items-center gap-3">
          <Link
            href="/profile"
            title="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <Settings className="h-5 w-5" />
          </Link>
          {session && (
            <button
              onClick={async () => {
                await signOut();
                router.replace("/");
              }}
              title="Logout"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <Logo href="/dashboard" />
            </div>
            <div className="hidden items-center gap-2 text-xs font-medium text-emerald-800 md:flex">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              <span>AgriMitra AI · Smart Agriculture Platform</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ProjectOverviewModal />
            <LanguageSwitcher />
            {session ? (
              <div className="flex items-center gap-2 rounded-full bg-emerald-50 py-1 pl-3 pr-1 text-xs font-semibold text-emerald-900">
                <span>Farmer</span>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white font-bold">
                  M
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-xl bg-emerald-100/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                Log In
              </Link>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 pt-6 pb-28 sm:px-8 md:pb-12">
          <InstallPrompt />
          {children}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Matching Image 1 Screen 3 with Raised Center Shutter) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-18 items-center justify-around border-t border-gray-200/80 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
        aria-label="Mobile Navigation"
      >
        {/* 1. Home */}
        <Link
          href="/dashboard"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/dashboard") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Home</span>
        </Link>

        {/* 2. Crop Care */}
        <Link
          href="/profile"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/profile") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <Sprout className="h-5 w-5" />
          <span>Crops</span>
        </Link>

        {/* 3. CENTER RAISED SCANNER BUTTON (Image 1 Screen 3 center button) */}
        <Link
          href="/detect"
          className="relative -top-5 flex h-15 w-15 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-xl shadow-emerald-900/30 transition-transform active:scale-95"
          aria-label="Scan Crop"
        >
          <ScanSearch className="h-7 w-7" />
        </Link>

        {/* 4. AI Advisor */}
        <Link
          href="/assistant"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/assistant") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <Bot className="h-5 w-5" />
          <span>Advisor</span>
        </Link>

        {/* 5. History */}
        <Link
          href="/history"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/history") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <History className="h-5 w-5" />
          <span>History</span>
        </Link>
      </nav>
    </div>
  );
}
