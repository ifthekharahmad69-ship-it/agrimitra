"use client";

import { AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { Notice } from "@/components/ui/Field";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { diseaseLabel, percent } from "@/lib/diseases";
import { VoiceExplanationPlayer } from "./VoiceExplanationPlayer";
import type { DiseaseKnowledge, TopPrediction } from "@/types";

interface Props {
  imageUrl: string | null;
  disease: string;
  confidence: number;
  requiresExpert: boolean;
  topPredictions?: TopPrediction[];
  knowledge: DiseaseKnowledge | null;
  actions?: React.ReactNode;
}

function Lines({ text }: { text: string }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length <= 1) return <p className="leading-relaxed text-paddy-900/80">{text}</p>;
  return (
    <ul className="list-disc space-y-1 pl-5 leading-relaxed text-paddy-900/80">
      {lines.map((l, i) => (
        <li key={i}>{l.replace(/^[-•]\s*/, "")}</li>
      ))}
    </ul>
  );
}

function Section({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return (
    <section className="space-y-2 border-t border-paddy-100 pt-5">
      <h3 className="text-lg font-semibold text-paddy-900">{title}</h3>
      <Lines text={text} />
    </section>
  );
}

export function ResultView({ imageUrl, disease, confidence, requiresExpert, topPredictions, knowledge, actions }: Props) {
  const { t } = useLanguage();
  const healthy = disease === "normal";
  const unverified = knowledge && !knowledge.last_verified_at;

  return (
    <article className="overflow-hidden rounded-2xl border border-paddy-100 bg-white shadow-soft">
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,18rem)_1fr]">
        <div>
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="Uploaded leaf" className="aspect-square w-full rounded-xl object-cover" />
          ) : (
            <div className="flex aspect-square items-center justify-center rounded-xl bg-paddy-50 text-sm text-paddy-900/50">
              Photo not available
            </div>
          )}
        </div>

        <div className="space-y-4">
          {requiresExpert && (
            <div className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900" role="alert">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="text-sm leading-relaxed">{t("result.low")}</p>
            </div>
          )}

          <div>
            <p className="text-sm text-paddy-900/60">Most likely result</p>
            <h2 className="mt-1 flex items-center gap-2 text-3xl font-semibold text-paddy-900">
              {healthy && !requiresExpert && <CheckCircle2 className="h-7 w-7 text-paddy-600" aria-hidden="true" />}
              {diseaseLabel(disease)}
            </h2>
          </div>

          <div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium text-paddy-900">{t("result.confidence")}</span>
              <span className="font-semibold text-paddy-900">{percent(confidence)}</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paddy-100" role="img" aria-label={`${percent(confidence)} confidence`}>
              <div
                className={`h-full rounded-full ${requiresExpert ? "bg-amber-500" : "bg-paddy-600"}`}
                style={{ width: `${Math.round(confidence * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-paddy-900/60">
              Confidence is the model&apos;s own score for this photo, not a measured field accuracy.
            </p>
          </div>

          {topPredictions && topPredictions.length > 1 && (
            <div>
              <p className="text-sm font-medium text-paddy-900">Other possibilities</p>
              <ul className="mt-1 space-y-0.5 text-sm text-paddy-900/75">
                {topPredictions.slice(1).map((p) => (
                  <li key={p.disease} className="flex justify-between">
                    <span>{diseaseLabel(p.disease)}</span>
                    <span>{percent(p.confidence)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Automatic AI Voice Advisor with Speaker Symbol */}
          <VoiceExplanationPlayer disease={disease} confidence={confidence} autoPlay={true} />

          <Notice>{t("result.notDiagnosis")}</Notice>
          {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}
        </div>
      </div>

      <div className="space-y-5 border-t border-paddy-100 bg-paddy-50/40 p-5 sm:p-7">
        {!knowledge ? (
          <Notice tone="warn">
            No reference information is on file for this result yet. Please ask your local agricultural officer.
          </Notice>
        ) : (
          <>
            {unverified && (
              <Notice tone="warn">
                This reference entry is still awaiting expert verification. Treat it as general background, and confirm
                with an agricultural expert before acting on it.
              </Notice>
            )}
            <Section title="About this result" text={knowledge.description} />
            {!healthy && (
              <>
                <Section title="Common symptoms" text={knowledge.symptoms} />
                <Section title="Possible causes" text={knowledge.causes} />
              </>
            )}
            <section className="space-y-2 border-t border-paddy-100 pt-5">
              <h3 className="text-lg font-semibold text-paddy-900">Management recommendations</h3>
              {knowledge.verified_recommendations ? (
                <Lines text={knowledge.verified_recommendations} />
              ) : (
                <p className="leading-relaxed text-paddy-900/75">
                  No verified treatment recommendation is on file for this result. Do not guess at chemicals or doses.
                  Please consult your local agricultural officer or Krishi Vigyan Kendra.
                </p>
              )}
            </section>
            <Section title="Prevention" text={knowledge.prevention} />
            <section className="space-y-1 border-t border-paddy-100 pt-5 text-sm text-paddy-900/70">
              <h3 className="text-lg font-semibold text-paddy-900">Related guidance</h3>
              <p>
                Ask the assistant to explain this result in your language. Source:{" "}
                {knowledge.source_name ?? "not yet recorded"}
                {knowledge.source_url && (
                  <>
                    {" "}
                    <a href={knowledge.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-paddy-700 underline">
                      open <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </>
                )}
                {knowledge.last_verified_at && <>. Last verified {new Date(knowledge.last_verified_at).toLocaleDateString()}</>}
              </p>
            </section>
          </>
        )}
      </div>
    </article>
  );
}
