"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Info } from "lucide-react";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectOverviewModal } from "@/components/ProjectOverviewModal";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useLanguage();

  const links = [
    { href: "#how", label: t("nav.how") },
    { href: "#features", label: t("nav.features") },
    { href: "#crops", label: t("nav.crops") },
    { href: "#assistant", label: t("nav.assistant") },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-paddy-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-paddy-800 md:flex" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-paddy-600">
              {l.label}
            </a>
          ))}
          <ProjectOverviewModal
            trigger={
              <button type="button" className="text-paddy-800 hover:text-paddy-600 font-medium">
                Problem Statement
              </button>
            }
          />
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          {user ? (
            <ButtonLink href="/dashboard">{t("nav.dashboard")}</ButtonLink>
          ) : (
            <>
              <Link href="/login" className="px-2 text-sm font-semibold text-paddy-800 hover:text-paddy-600">
                {t("nav.login")}
              </Link>
              <ButtonLink href="/register">{t("nav.register")}</ButtonLink>
            </>
          )}
        </div>
        <button
          className="flex h-11 w-11 items-center justify-center rounded-lg text-paddy-900 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="space-y-4 border-t border-paddy-100 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Main">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-paddy-900 hover:bg-paddy-50"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <LanguageSwitcher />
          <div className="flex gap-2">
            {user ? (
              <ButtonLink href="/dashboard" className="flex-1">
                {t("nav.dashboard")}
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="secondary" className="flex-1">
                  {t("nav.login")}
                </ButtonLink>
                <ButtonLink href="/register" className="flex-1">
                  {t("nav.register")}
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
