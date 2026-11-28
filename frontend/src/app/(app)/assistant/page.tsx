"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChatPanel } from "@/components/assistant/ChatPanel";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/providers/LanguageProvider";

function AssistantInner() {
  const detection = useSearchParams().get("detection") ?? undefined;
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-paddy-900">{t("assistant.title")}</h1>
        <LanguageSwitcher />
      </div>
      {detection && (
        <p className="rounded-lg bg-paddy-100 px-3 py-2 text-sm text-paddy-900">
          The assistant knows about the result you just opened. It treats it as a prediction, not a confirmed diagnosis.
        </p>
      )}
      <ChatPanel detectionId={detection} />
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense>
      <AssistantInner />
    </Suspense>
  );
}
