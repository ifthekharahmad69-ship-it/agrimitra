"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Bot, Download, Loader2 } from "lucide-react";
import { ResultView } from "@/components/detect/ResultView";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { createReport, getDetection } from "@/services/api";
import type { Detection } from "@/types";

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [detection, setDetection] = useState<Detection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    getDetection(id).then(setDetection).catch((e: Error) => setError(e.message));
  }, [id]);

  async function download() {
    setReportBusy(true);
    setReportError(null);
    try {
      const r = await createReport(id);
      window.open(r.report_url, "_blank", "noopener");
    } catch (e) {
      setReportError(e instanceof Error ? e.message : "Could not create the report.");
    } finally {
      setReportBusy(false);
    }
  }

  if (error) {
    return (
      <div className="space-y-3">
        <Notice tone="error">{error}</Notice>
        <Link href="/history" className="font-medium text-paddy-700 underline">
          Back to history
        </Link>
      </div>
    );
  }
  if (!detection) return <p className="py-10 text-center text-paddy-900/60">{t("common.loading")}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold text-paddy-900">Diagnosis report</h1>
        <p className="text-sm text-paddy-900/60">{new Date(detection.created_at).toLocaleString()}</p>
      </div>
      <ResultView
        imageUrl={detection.signed_image_url}
        disease={detection.predicted_disease}
        confidence={detection.confidence}
        requiresExpert={detection.prediction_status === "needs_expert_confirmation"}
        knowledge={detection.knowledge}
        actions={
          <>
            <ButtonLink href={`/assistant?detection=${detection.id}`}>
              <Bot className="h-4 w-4" aria-hidden="true" />
              {t("common.askAssistant")}
            </ButtonLink>
            <Button variant="secondary" onClick={download} disabled={reportBusy}>
              {reportBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
              {t("common.downloadReport")}
            </Button>
          </>
        }
      />
      {reportError && <Notice tone="error">{reportError}</Notice>}
      <p className="text-sm text-paddy-900/65">{t("common.saved")}: this check is in your history.</p>
    </div>
  );
}
