"use client";

import { Mic } from "lucide-react";
import { DICT, LANGUAGES } from "@/lib/i18n";

export function MultilingualSection() {
  return (
    <section id="assistant" className="bg-paddy-900 py-20 text-paddy-50">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">Ask in the language you farm in</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-paddy-100/85">
            The assistant answers in Telugu, Hindi or English, in plain words. You can type, or tap the microphone and
            speak. It reads answers back aloud for people who prefer listening to reading.
          </p>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-paddy-100/70">
            It answers from a verified knowledge base. When it has no verified guidance, it says so and points you to
            an agricultural expert instead of guessing.
          </p>
        </div>
        <div className="space-y-3">
          {LANGUAGES.map((l) => (
            <div key={l.code} className="flex items-center gap-4 rounded-2xl bg-white/8 px-5 py-4 ring-1 ring-white/15">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paddy-500">
                <Mic className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p lang={l.code} className="text-lg font-medium">
                  {DICT["lang.sample"][l.code]}
                </p>
                <p className="text-sm text-paddy-100/65">{l.native}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
