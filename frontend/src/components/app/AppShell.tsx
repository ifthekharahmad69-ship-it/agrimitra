"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ScanSearch,
  Bot,
  Mic,
  History,
  Sprout,
  User,
  Settings,
  Bell,
  Search,
  ChevronDown,
  LogOut,
  Globe,
} from "lucide-react";
import { InstallPrompt } from "@/components/InstallPrompt";
import { ProjectOverviewModal } from "@/components/ProjectOverviewModal";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n";
import type { Lang } from "@/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/detect", label: "Detect Disease", icon: ScanSearch },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/assistant?mode=voice", label: "Voice Assistant", icon: Mic },
  { href: "/history", label: "Diagnosis History", icon: History },
  { href: "/profile#crops", label: "My Crops", icon: Sprout },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/profile#settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, signOut } = useAuth();
  const { lang, setLang } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const active = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href.split("#")[0].split("?")[0]);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/assistant?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="flex min-h-screen bg-[#f4f7f4]">
      {/* ========================================================= */}
      {/* LEFT SIDEBAR (Dark Forest Green matching user screenshot) */}
      {/* ========================================================= */}
      <aside className="sticky top-0 hidden h-screen w-64 flex-shrink-0 flex-col justify-between bg-gradient-to-b from-[#09381e] via-[#0b3d22] to-[#062916] text-white shadow-xl lg:flex z-30">
        <div className="flex flex-col p-5">
          {/* Logo & Brand Header */}
          <Link href="/dashboard" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-green-500 text-white shadow-lg shadow-emerald-950/40">
              <Sprout className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-bold tracking-tight text-white">
                  AgriMitra AI
                </span>
              </div>
              <p className="text-[11px] font-medium text-emerald-200/80">
                Your Intelligent Farming Companion
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="mt-8 flex flex-col gap-1.5">
            {NAV_ITEMS.map((n) => {
              const isActive = active(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`flex items-center gap-3.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#16a34a] text-white shadow-md shadow-emerald-950/30"
                      : "text-emerald-100/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <n.icon className={`h-4 w-4 ${isActive ? "text-white" : "text-emerald-300/80"}`} />
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Language Selector Pill */}
          <div className="mt-6">
            <div className="relative inline-flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-emerald-100 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-emerald-300" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Lang)}
                  aria-label="Select language"
                  className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code} className="text-gray-900 bg-white">
                      {l.native} ({l.label})
                    </option>
                  ))}
                </select>
              </div>
              <ChevronDown className="h-3 w-3 text-emerald-300 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Sidebar Bottom Banner: Farmer Photo & Quote */}
        <div className="p-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 border border-white/10">
            {/* Background Farmer Image */}
            <img
              src="https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=600&q=80"
              alt="Farmer in paddy field"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-45 -z-10"
            />
            <div className="relative z-10 flex flex-col justify-end min-h-[70px]">
              <p className="font-serif italic text-xs font-medium text-emerald-100 leading-snug">
                &ldquo;Healthy Crops... Prosperous Farmers...&rdquo;
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* MAIN CONTENT AREA */}
      {/* ========================================================= */}
      <div className="flex flex-1 flex-col overflow-x-hidden min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 flex h-18 items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md sm:px-8">
          {/* Left: Search Box (exact match to screenshot) */}
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <form onSubmit={handleSearch} className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-gray-200 bg-gray-50/70 py-2 pl-10 pr-4 text-xs font-normal text-gray-800 placeholder-gray-400 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </form>
          </div>

          {/* Right Header Section: Notifications & User Profile */}
          <div className="flex items-center gap-4">
            <ProjectOverviewModal />

            {/* Notification Bell with Badge */}
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-600 transition-colors hover:bg-gray-100"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm">
                2
              </span>
            </button>

            {/* Farmer Profile Badge / Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-full p-1 pl-1.5 transition hover:bg-gray-50"
              >
                <img
                  src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80"
                  alt="Ramesh Kumar"
                  className="h-9 w-9 rounded-full object-cover border-2 border-emerald-500"
                />
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-bold leading-tight text-gray-900">
                    {session?.user?.user_metadata?.full_name || "Ramesh Kumar"}
                  </p>
                  <p className="text-[11px] font-medium text-gray-500">Farmer</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-gray-400 hidden sm:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl z-50">
                  <Link
                    href="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <User className="h-4 w-4" />
                    Farmer Profile
                  </Link>
                  <Link
                    href="/detect"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <ScanSearch className="h-4 w-4" />
                    Diagnose Leaves
                  </Link>
                  {session ? (
                    <button
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await signOut();
                        router.replace("/");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      Log In
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 pt-6 pb-28 sm:px-8 md:pb-12">
          <InstallPrompt />
          {children}
        </main>
      </div>

      {/* ========================================================= */}
      {/* MOBILE BOTTOM NAVIGATION BAR (for small screens) */}
      {/* ========================================================= */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-18 items-center justify-around border-t border-gray-200/80 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
        aria-label="Mobile Navigation"
      >
        <Link
          href="/dashboard"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/dashboard") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/assistant"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/assistant") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <Bot className="h-5 w-5" />
          <span>Assistant</span>
        </Link>

        {/* Center Raised Scanner Button */}
        <Link
          href="/detect"
          className="relative -top-5 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-xl shadow-emerald-900/30 transition-transform active:scale-95"
          aria-label="Scan Crop"
        >
          <ScanSearch className="h-6 w-6" />
        </Link>

        <Link
          href="/history"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/history") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <History className="h-5 w-5" />
          <span>History</span>
        </Link>

        <Link
          href="/profile"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            active("/profile") ? "text-emerald-700" : "text-gray-400"
          }`}
        >
          <User className="h-5 w-5" />
          <span>Profile</span>
        </Link>
      </nav>
    </div>
  );
}
