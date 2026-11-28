"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n";
import type { Lang } from "@/types";

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();
  return (
    <label className="flex items-center gap-1.5 text-sm text-paddy-800">
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{t("common.language")}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="min-h-9 rounded-lg border border-paddy-200 bg-white px-2 text-sm"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native}
          </option>
        ))}
      </select>
    </label>
  );
}
