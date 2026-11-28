"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, ScanSearch } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { diseaseLabel, percent } from "@/lib/diseases";
import { listDetections } from "@/services/api";
import type { Detection } from "@/types";

export default function HistoryPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<Detection[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listDetections().then(setItems).catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-paddy-900">{t("nav.history")}</h1>
      {error && <Notice tone="error">{error}</Notice>}
      {!items && !error && <p className="text-paddy-900/60">{t("common.loading")}</p>}
      {items && items.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-paddy-300 bg-white px-6 py-14 text-center">
          <ScanSearch className="h-9 w-9 text-paddy-600" aria-hidden="true" />
          <p className="text-paddy-900">No saved checks yet. Check a leaf and save it to see it here.</p>
          <ButtonLink href="/detect">{t("nav.detect")}</ButtonLink>
        </div>
      )}
      {items && items.length > 0 && (
        <ul className="divide-y divide-paddy-100 overflow-hidden rounded-2xl border border-paddy-100 bg-white shadow-soft">
          {items.map((d) => (
            <li key={d.id}>
              <Link href={`/result/${d.id}`} className="flex items-center gap-4 p-4 hover:bg-paddy-50">
                {d.signed_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.signed_image_url} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                ) : (
                  <div className="h-16 w-16 shrink-0 rounded-lg bg-paddy-100" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-paddy-900">{diseaseLabel(d.predicted_disease)}</p>
                  <p className="text-sm text-paddy-900/65">
                    {percent(d.confidence)} confidence · {new Date(d.created_at).toLocaleDateString()}
                  </p>
                  {d.prediction_status === "needs_expert_confirmation" && (
                    <p className="mt-0.5 text-xs font-medium text-amber-800">Needs expert confirmation</p>
                  )}
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-paddy-900/40" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
