"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bot } from "lucide-react";
import { LeafUploader } from "@/components/detect/LeafUploader";
import { ResultView } from "@/components/detect/ResultView";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { predictImage, listCrops } from "@/services/api";
import type { Crop, PredictionResult } from "@/types";

export default function DetectPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { session } = useAuth();
  const isLoggedIn = Boolean(session);
  const [file, setFile] = useState<File | null>(null);
  // Only save if user is logged in; guests can still scan without saving
  const [save, setSave] = useState(false);
  const [cropId, setCropId] = useState("");
  const [crops, setCrops] = useState<Crop[]>([]);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    listCrops().then(setCrops).catch(() => {});
  }, []);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function run(saveNow: boolean) {
    if (!file) return;
    // Never save if not logged in — backend would 401
    const shouldSave = saveNow && isLoggedIn;
    setError(null);
    setUploading(true);
    setAnalysing(false);
    setProgress(0);
    try {
      const res = await predictImage(file, { save: shouldSave, cropId: cropId || undefined }, (f) => {
        setProgress(f);
        if (f >= 1) {
          setUploading(false);
          setAnalysing(true);
        }
      });
      if (res.detection_id) return router.push(`/result/${res.detection_id}`);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setUploading(false);
      setAnalysing(false);
    }
  }

  if (result) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-paddy-900">{t("detect.title")}</h1>
        <ResultView
          imageUrl={previewUrl}
          disease={result.predicted_disease}
          confidence={result.confidence}
          requiresExpert={result.requires_expert_confirmation}
          topPredictions={result.top_predictions}
          knowledge={result.knowledge}
          actions={
            <>
              {isLoggedIn ? (
                <Button onClick={() => run(true)} disabled={uploading || analysing}>
                  {t("common.saveDiagnosis")}
                </Button>
              ) : (
                <Link href="/login">
                  <Button>Log in to save</Button>
                </Link>
              )}
              <Button variant="secondary" onClick={() => setResult(null)}>
                Check another leaf
              </Button>
            </>
          }
        />
        {error && <Notice tone="error">{error}</Notice>}
        <p className="text-sm text-paddy-900/65">
          This result is not saved. Saving checks the photo again and adds it to your{" "}
          <Link href="/history" className="font-medium underline">
            history
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-paddy-900">{t("detect.title")}</h1>
        <p className="mt-1 text-paddy-900/70">
          Photograph one affected leaf. For the best result, use daylight and keep the leaf in focus.
        </p>
      </div>
      <LeafUploader file={file} onFile={setFile} onSubmit={() => run(save && isLoggedIn)} uploading={uploading} progress={progress} analysing={analysing}>
        <div className="space-y-3 rounded-xl border border-paddy-100 bg-white p-4">
          <label className="flex min-h-11 items-center gap-3 text-sm text-paddy-900">
            <input
              type="checkbox"
              checked={save && isLoggedIn}
              onChange={(e) => setSave(e.target.checked)}
              disabled={!isLoggedIn}
              className="h-5 w-5 accent-paddy-700 disabled:opacity-40"
            />
            {t("detect.saveToHistory")}
            {!isLoggedIn && (
              <Link href="/login" className="ml-1 font-medium text-paddy-700 underline text-xs">
                (log in to save)
              </Link>
            )}
          </label>
          {crops.length > 0 && save && (
            <label className="block text-sm text-paddy-900">
              Link to one of your crops (optional)
              <select value={cropId} onChange={(e) => setCropId(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-paddy-200 bg-white px-3">
                <option value="">None</option>
                {crops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.crop_name}
                    {c.variety ? ` (${c.variety})` : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </LeafUploader>
      {error && <Notice tone="error">{error}</Notice>}
      <p className="flex items-center gap-2 text-sm text-paddy-900/65">
        <Bot className="h-4 w-4" aria-hidden="true" />
        After the result you can ask the assistant to explain it.
      </p>
    </div>
  );
}
